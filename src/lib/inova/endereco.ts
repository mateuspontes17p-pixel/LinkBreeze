/** Regras do endereço da loja: inovalink.inovavitrine.online/<endereco>. */

export const PREFIXO_ENDERECO = "inovalink.inovavitrine.online/";

/** Caminhos que o próprio sistema usa e não podem virar endereço de loja. */
const RESERVADOS = new Set([
  "accounts",
  "admin",
  "api",
  "audit",
  "cadastro",
  "dashboard",
  "domains",
  "entrar",
  "go",
  "inova",
  "inovalink",
  "invite",
  "links",
  "login",
  "pages",
  "profile",
  "screenshots",
  "settings",
  "setup",
  "theme",
  "unlock",
]);

/** Ajusta o que a pessoa digita: minúsculas, sem acento, espaço vira hífen. */
export function ajustarEndereco(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\s_.]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-/, "")
    .slice(0, 30);
}

/** Devolve a mensagem do problema, ou null quando o endereço serve. */
export function problemaDoEndereco(endereco: string): string | null {
  if (!endereco) return "Digite o nome da sua loja.";
  if (endereco.length < 3) return "Use pelo menos 3 letras ou números.";
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(endereco)) {
    return "Use só letras, números e hífen, sem hífen no começo ou no fim.";
  }
  if (RESERVADOS.has(endereco)) return "Esse endereço é usado pelo sistema. Escolha outro.";
  return null;
}

/** Endereço do cadastro levando o nome e o modelo escolhidos. */
export function urlDoCadastro(endereco?: string, modelo?: string): string {
  const q = new URLSearchParams();
  if (endereco) q.set("handle", endereco);
  if (modelo) q.set("tema", modelo);
  const texto = q.toString();
  return texto ? `/cadastro?${texto}` : "/cadastro";
}
