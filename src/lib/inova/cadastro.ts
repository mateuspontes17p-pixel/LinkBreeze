/** Regras dos campos do cadastro aberto. Sem banco: serve no servidor e nos testes. */
import { ajustarEndereco, problemaDoEndereco } from "@/lib/inova/endereco";

export interface DadosDoCadastro {
  endereco: string;
  email: string;
  whatsapp: string;
  senha: string;
}

export type CampoDoCadastro = "endereco" | "email" | "whatsapp" | "senha";

export type Conferencia =
  | { ok: true; dados: DadosDoCadastro }
  | { ok: false; campo: CampoDoCadastro; mensagem: string };

/** O e-mail também é o usuário de entrada, que aceita até 64 caracteres. */
const TAMANHO_MAXIMO_EMAIL = 64;
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** O dono da instalação entra com um e-mail ou com um nome de usuário. */
export const FORMATO_USUARIO_DO_DONO = /^([a-zA-Z0-9_.-]+|[^\s@]+@[^\s@]+\.[^\s@]{2,})$/;

/** A entrada procura o e-mail em minúsculas, então ele é guardado assim. */
export function arrumarUsuario(texto: string): string {
  const usuario = texto.trim();
  return usuario.includes("@") ? usuario.toLowerCase() : usuario;
}

/** Devolve o número com DDI 55, ou null quando não parece um celular ou fixo do Brasil. */
export function arrumarWhatsapp(texto: string): string | null {
  let numeros = texto.replace(/\D/g, "");
  if ((numeros.length === 12 || numeros.length === 13) && numeros.startsWith("55")) {
    numeros = numeros.slice(2);
  }
  if (numeros.length !== 10 && numeros.length !== 11) return null;
  // DDD brasileiro vai de 11 a 99 e não tem zero.
  if (!/^[1-9][1-9]/.test(numeros)) return null;
  return `55${numeros}`;
}

export function conferirCadastro(entrada: {
  endereco: string;
  email: string;
  whatsapp: string;
  senha: string;
}): Conferencia {
  const endereco = ajustarEndereco(entrada.endereco).replace(/-$/, "");
  const problema = problemaDoEndereco(endereco);
  if (problema) return { ok: false, campo: "endereco", mensagem: problema };
  if (/^\d+$/.test(endereco)) {
    return { ok: false, campo: "endereco", mensagem: "O endereço precisa ter pelo menos uma letra." };
  }

  const email = entrada.email.trim().toLowerCase();
  if (!FORMATO_EMAIL.test(email)) {
    return { ok: false, campo: "email", mensagem: "Confira o seu e-mail." };
  }
  if (email.length > TAMANHO_MAXIMO_EMAIL) {
    return { ok: false, campo: "email", mensagem: "Use um e-mail com até 64 caracteres." };
  }

  const whatsapp = arrumarWhatsapp(entrada.whatsapp);
  if (!whatsapp) {
    return { ok: false, campo: "whatsapp", mensagem: "Digite o WhatsApp com DDD." };
  }

  const senha = entrada.senha;
  if (senha.length < 8 || senha.length > 256 || !/\p{L}/u.test(senha) || !/\d/.test(senha)) {
    return { ok: false, campo: "senha", mensagem: "A senha precisa ter 8 ou mais, com letras e números." };
  }

  return { ok: true, dados: { endereco, email, whatsapp, senha } };
}
