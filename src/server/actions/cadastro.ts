"use server";

import { headers } from "next/headers";

import { createSession, hashPassword } from "@/lib/auth";
import { demoGuard } from "@/lib/demo-guard";
import { conferirCadastro, type CampoDoCadastro } from "@/lib/inova/cadastro";
import { entradaDeTesteLigada } from "@/lib/inova/entrada-de-teste";
import { TEMA_DA_MARCA } from "@/lib/inova/tema-da-conta";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/rate-limit-ip";
import { recordAudit } from "@/server/audit";
import { donoDeTeste, senhaQueNinguemSabe } from "@/server/inova/dono-de-teste";
import { criarContaAberta, getPapelDeMembro, getUserCount } from "@/server/queries";

export type ResultadoDoCadastro =
  | { ok: true }
  | { ok: false; campo?: CampoDoCadastro; mensagem: string };

const MUITAS_TENTATIVAS = "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
const FECHADO = "O cadastro ainda não está aberto.";

/**
 * Cadastro aberto (público, sem sessão): cria a conta de dono de loja com
 * e-mail e WhatsApp, publica a página no endereço escolhido e já entra.
 */
export async function criarContaAction(formData: FormData): Promise<ResultadoDoCadastro> {
  if (demoGuard()) return { ok: false, mensagem: FECHADO };

  const cabecalhos = await headers();
  const semSenha = entradaDeTesteLigada(cabecalhos.get("host"));
  const ip = clientIp(cabecalhos);
  // Um teto por origem e outro geral, para ninguém encher o banco de contas.
  if (!rateLimit(`cadastro:${ip}`, 5, 60_000).ok || !rateLimit("cadastro:geral", 30, 60_000).ok) {
    return { ok: false, mensagem: MUITAS_TENTATIVAS };
  }

  const conferencia = conferirCadastro({
    endereco: String(formData.get("endereco") ?? ""),
    email: String(formData.get("email") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    // No endereço de teste ninguém digita senha.
    senha: semSenha ? senhaQueNinguemSabe() : String(formData.get("senha") ?? ""),
  });
  if (!conferencia.ok) {
    return { ok: false, campo: conferencia.campo, mensagem: conferencia.mensagem };
  }
  const { endereco, email, whatsapp, senha } = conferencia.dados;

  if (semSenha) await donoDeTeste();

  // Antes do primeiro dono da instalação, ninguém de fora cria conta.
  const papelId = (await getUserCount()) > 0 ? await getPapelDeMembro() : null;
  if (!papelId) return { ok: false, mensagem: FECHADO };

  const resultado = await criarContaAberta({
    email,
    senhaHash: await hashPassword(senha),
    whatsapp,
    aceitouContato: formData.get("aceitaContato") === "on",
    endereco,
    papelId,
    tema: TEMA_DA_MARCA,
  });
  if (!resultado.ok) {
    return resultado.campo === "email"
      ? { ok: false, campo: "email", mensagem: "Já existe uma conta com este e-mail. Entre com a sua senha." }
      : { ok: false, campo: "endereco", mensagem: "Esse endereço já tem dono. Escolha outro." };
  }

  await recordAudit("account.created", email, { via: "cadastro" }, {
    actor: { userId: resultado.user.id, username: email },
    ip,
  });
  await createSession(resultado.user.id, email);
  return { ok: true };
}
