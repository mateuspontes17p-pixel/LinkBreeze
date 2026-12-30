import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AuroraBackground } from "@/components/aurora/AuroraBackground";
import { FormularioCadastro } from "@/components/inova/FormularioCadastro";
import { getSession } from "@/lib/auth";
import { ajustarEndereco } from "@/lib/inova/endereco";
import { entradaDeTesteLigada } from "@/lib/inova/entrada-de-teste";

export const metadata: Metadata = { title: "Criar conta | Inova Link", robots: { index: false } };

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ handle?: string }> }) {
  const semSenha = entradaDeTesteLigada((await headers()).get("host"));
  // No teste o formulário aparece mesmo para quem já entrou, para dar para conferir.
  if (!semSenha && (await getSession())) redirect("/dashboard");
  const { handle } = await searchParams;

  return (
    <div className="lb-painel min-h-dvh w-full">
      <AuroraBackground />
      <FormularioCadastro semSenha={semSenha} enderecoInicial={ajustarEndereco(typeof handle === "string" ? handle : "")} />
    </div>
  );
}
