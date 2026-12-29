/** Que tema do banco cada modelo da vitrine usa na página nova. */
import { base, PRESETS, type ThemePreset } from "@/lib/theme-presets";
import { MODELOS, type Modo, type Paleta, paletaDe } from "@/lib/inova/modelos";

/** Modelos que não vêm prontos da base e viram tema no primeiro uso. */
const PROPRIOS: Record<string, string> = {
  "verde-esmeralda": "Verde-Esmeralda",
  // Os desenhos em mosaico e em lista ainda não entraram na página real:
  // por enquanto essas contas abrem no tema claro da marca.
  bento: "Inova Claro",
  linkfolio: "Inova Claro",
};

function temaProprio(nome: string, p: Paleta, modo: Modo): ThemePreset {
  const degrade = p.fundo.startsWith("radial-gradient");
  return {
    ...base,
    name: nome,
    isPreset: true,
    isActive: false,
    mode: modo === "claro" ? "light" : "dark",
    backgroundType: "solid",
    backgroundValue: degrade ? "#071712" : p.fundo,
    fontFamily: "outfit",
    animationType: "lift",
    primaryColor: p.destaqueFundo,
    secondaryColor: p.titulo,
    cardBackground: p.cartao,
    cardBorderColor: p.borda,
    textColor: p.texto,
    mutedTextColor: p.textoSuave,
    linkStyle: "outline",
    radius: "8px",
    borderWidth: "1px",
    shadowStrength: "subtle",
  };
}

/** O tema para o modelo escolhido; o padrão é o destaque da vitrine. */
export function temaDoModelo(slug: string): ThemePreset {
  const modelo = MODELOS.find((m) => m.slug === slug) ?? MODELOS[0];
  const nomeProprio = PROPRIOS[modelo.slug];
  if (!nomeProprio) {
    const daBase = PRESETS.find((p) => p.name === modelo.nome);
    if (daBase) return daBase;
  }
  const modo: Modo = nomeProprio === "Verde-Esmeralda" ? "escuro" : "claro";
  return temaProprio(nomeProprio ?? "Inova Claro", paletaDe(modelo, modo), modo);
}
