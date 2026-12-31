/**
 * Cores dos blocos do OpenBento. O editor guarda a cor do cartão como classe
 * Tailwind (`bg-red-500`, `bg-[#1B2A24]`, `bg-gradient-to-br from-… to-…`) e a do
 * texto como `text-white`, `text-gray-900`, `text-[#1B2A24]` ou `text-brand`.
 * Aqui só entra o que o editor oferece: a classe vira cor CSS pura, sem
 * Tailwind dinâmico e sem aceitar nada fora da lista.
 */

const TOM: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  "gray-100": "#f3f4f6",
  "gray-900": "#111827",
  "gray-500": "#6b7280",
  "red-200": "#fecaca",
  "red-300": "#fca5a5",
  "red-500": "#ef4444",
  "orange-400": "#fb923c",
  "orange-500": "#f97316",
  "amber-400": "#fbbf24",
  "yellow-200": "#fef08a",
  "yellow-400": "#facc15",
  "yellow-500": "#eab308",
  "emerald-400": "#34d399",
  "emerald-500": "#10b981",
  "blue-400": "#60a5fa",
  "blue-500": "#3b82f6",
  "blue-900": "#1e3a8a",
  "indigo-400": "#818cf8",
  "violet-500": "#8b5cf6",
  "violet-600": "#7c3aed",
  "purple-300": "#d8b4fe",
  "purple-600": "#9333ea",
  "purple-900": "#581c87",
  "pink-300": "#f9a8d4",
  "pink-500": "#ec4899",
  "rose-400": "#fb7185",
};

const HEX = /^\[(#[0-9a-f]{3,8})\]$/i;
const DIRECAO: Record<string, string> = {
  t: "to top",
  tr: "to top right",
  r: "to right",
  br: "to bottom right",
  b: "to bottom",
  bl: "to bottom left",
  l: "to left",
  tl: "to top left",
};

function tom(nome: string): string | undefined {
  const h = HEX.exec(nome);
  return h ? h[1] : TOM[nome];
}

/** Classe de fundo do editor (`bg-…`) → valor CSS de `background`. Desconhecida = undefined. */
export function fundoDaClasse(classe: string | undefined): string | undefined {
  if (!classe) return undefined;
  const partes = classe.trim().split(/\s+/);
  const base = partes[0];
  if (base.startsWith("bg-gradient-to-")) {
    const dir = DIRECAO[base.slice("bg-gradient-to-".length)];
    const paradas = partes
      .slice(1)
      .map((p) => /^(from|via|to)-(.+)$/.exec(p))
      .filter((m): m is RegExpExecArray => !!m)
      .map((m) => ({ papel: m[1], cor: tom(m[2]) }));
    if (!dir || paradas.some((p) => !p.cor) || paradas.length < 2) return undefined;
    return `linear-gradient(${dir}, ${paradas.map((p) => p.cor).join(", ")})`;
  }
  if (base.startsWith("bg-")) return tom(base.slice(3));
  return undefined;
}

/** Classe de texto do editor → cor CSS; `marca` = ícone/rede na cor oficial. */
export function corDoTexto(classe: string | undefined): { cor?: string; marca?: boolean } {
  if (!classe) return {};
  if (classe === "text-brand") return { marca: true };
  if (!classe.startsWith("text-")) return {};
  const cor = tom(classe.slice(5));
  return cor ? { cor } : {};
}

/** Classes aceitas no JSON (formato do editor, sem nada além do necessário). */
export const CLASSE_FUNDO = /^bg-[a-z0-9[\]#-]+(\s+(from|via|to)-[a-z0-9[\]#-]+){0,3}$/i;
export const CLASSE_TEXTO = /^text-[a-z0-9[\]#-]+$/i;
