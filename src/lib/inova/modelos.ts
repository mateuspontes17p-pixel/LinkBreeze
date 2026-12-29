/**
 * Os 14 modelos da vitrine do Inova Link, na ordem da especificação:
 * o destaque Verde-Esmeralda, os layouts Bento e Linkfolio e os 11 temas
 * herdados da base. Cada modelo vira um conjunto de variáveis --il-* que a
 * prévia do celular usa. Sem banco: serve tanto no servidor quanto no navegador.
 */
import { PRESETS, type ThemePreset } from "@/lib/theme-presets";
import { resolveBackground, resolveThemeTokens } from "@/lib/theme-tokens";

export type Modo = "claro" | "escuro";

/** Como os blocos se organizam na tela do celular. */
export type Arranjo = "lista" | "mosaico";

export interface Paleta {
  fundo: string;
  cartao: string;
  borda: string;
  texto: string;
  textoSuave: string;
  titulo: string;
  destaqueFundo: string;
  destaqueTexto: string;
  raio: string;
  larguraBorda: string;
  sombra: string;
  fonte: string;
}

export interface Modelo {
  slug: string;
  nome: string;
  perfil: string;
  arranjo: Arranjo;
  /** Acabamento dos cartões (classe il-estilo-*). */
  estilo: string;
  /** Modo com que o modelo abre. */
  modoInicial: Modo;
  /** Um modo só quando o tema da base não tem versão alternativa. */
  paletas: Partial<Record<Modo, Paleta>>;
  destaque?: boolean;
}

const FONTE_TEXTO = "'Plus Jakarta Sans Variable', var(--lb-font-dm-sans), system-ui, sans-serif";

const COMUM = {
  raio: "8px",
  larguraBorda: "1px",
  sombra: "none",
  fonte: FONTE_TEXTO,
} as const;

/** Tema claro padrão da marca (Inovai Claro). */
export const INOVA_CLARO: Paleta = {
  ...COMUM,
  fundo: "#F4F1EA",
  cartao: "#FFFFFF",
  borda: "#D8D2C5",
  texto: "#1B2A24",
  textoSuave: "#4D5E57",
  titulo: "#1B2A24",
  destaqueFundo: "#1F4E3D",
  destaqueTexto: "#FFFFFF",
};

const INOVA_ESCURO: Paleta = {
  ...COMUM,
  fundo: "#1B2A24",
  cartao: "#24372F",
  borda: "#3A4F45",
  texto: "#F4F1EA",
  textoSuave: "#C9D6CE",
  titulo: "#F4F1EA",
  destaqueFundo: "#F4F1EA",
  destaqueTexto: "#1B2A24",
};

export const VERDE_ESMERALDA_ESCURO: Paleta = {
  ...COMUM,
  fundo: "radial-gradient(120% 55% at 50% 0%, #0E2B21 0%, #071712 70%)",
  cartao: "#0D261D",
  borda: "rgba(212,175,95,0.32)",
  texto: "#F7F1E1",
  textoSuave: "#B8C7BF",
  titulo: "#D4AF5F",
  destaqueFundo: "#D4AF5F",
  destaqueTexto: "#071712",
};

const VERDE_ESMERALDA_CLARO: Paleta = {
  ...COMUM,
  fundo: "#F7F1E1",
  cartao: "#FFFDF6",
  borda: "rgba(138,106,31,0.35)",
  texto: "#0D261D",
  textoSuave: "#3F5A4D",
  titulo: "#0D261D",
  destaqueFundo: "#0D261D",
  destaqueTexto: "#E8CF90",
};

/** Traduz um tema da base para a paleta da prévia. */
export function paletaDoTema(tema: ThemePreset): Paleta {
  const { cssVars } = resolveThemeTokens(tema);
  const v = (nome: string) => cssVars[nome] ?? "";
  const aurora = tema.backgroundType === "aurora";
  return {
    fundo: aurora
      ? `radial-gradient(90% 55% at 15% 5%, ${tema.primaryColor}88 0%, transparent 65%), radial-gradient(80% 50% at 90% 40%, ${tema.secondaryColor}55 0%, transparent 70%), ${tema.backgroundValue}`
      : resolveBackground(tema),
    cartao: v("--lb-card-bg"),
    borda: v("--lb-card-border"),
    texto: v("--lb-text"),
    textoSuave: v("--lb-text-muted"),
    titulo: v("--lb-text"),
    destaqueFundo: v("--lb-accent"),
    destaqueTexto: v("--lb-btn-text"),
    raio: v("--lb-card-radius"),
    larguraBorda: v("--lb-border-width"),
    sombra: v("--lb-shadow"),
    fonte: v("--lb-font"),
  };
}

function modeloDaBase(nome: string, slug: string, perfil: string): Modelo {
  const tema = PRESETS.find((p) => p.name === nome);
  if (!tema) throw new Error(`Tema da base não encontrado: ${nome}`);
  return {
    slug,
    nome,
    perfil,
    arranjo: "lista",
    estilo: tema.linkStyle,
    modoInicial: tema.mode === "light" ? "claro" : "escuro",
    paletas: { [tema.mode === "light" ? "claro" : "escuro"]: paletaDoTema(tema) },
  };
}

export const MODELOS: Modelo[] = [
  {
    slug: "verde-esmeralda",
    nome: "Verde-Esmeralda",
    perfil: "Fundo verde-esmeralda escuro com detalhes dourados e logo oficial.",
    arranjo: "lista",
    estilo: "filete",
    modoInicial: "escuro",
    paletas: { escuro: VERDE_ESMERALDA_ESCURO, claro: VERDE_ESMERALDA_CLARO },
    destaque: true,
  },
  {
    slug: "bento",
    nome: "Bento",
    perfil: "Visual em grade organizada com cartões de destaque e produtos.",
    arranjo: "mosaico",
    estilo: "filete",
    modoInicial: "claro",
    paletas: { claro: INOVA_CLARO, escuro: INOVA_ESCURO },
  },
  {
    slug: "linkfolio",
    nome: "Linkfolio",
    perfil: "Lista limpa e direta para leitura rápida no celular.",
    arranjo: "lista",
    estilo: "filete",
    modoInicial: "claro",
    paletas: { claro: INOVA_CLARO, escuro: INOVA_ESCURO },
  },
  modeloDaBase("Minimal Light", "minimal-light", "Claro, limpo e leve, combina com qualquer segmento."),
  modeloDaBase("Editorial Paper", "editorial-paper", "Estilo papelaria e revista, ótimo para marcas autorais."),
  modeloDaBase("Pastel Soft", "pastel-soft", "Tons suaves e acolhedores para presentes, doces e ateliês."),
  modeloDaBase("Aurora", "aurora", "Degradês modernos com leitura clara e destaque suave."),
  modeloDaBase("Glassmorphism", "glassmorphism", "Cartões translúcidos sobre fundo colorido em camadas."),
  modeloDaBase("Retro Sunset", "retro-sunset", "Cores quentes inspiradas no pôr do sol para marcas vibrantes."),
  modeloDaBase("Brutalist", "brutalist", "Contraste forte, bordas marcadas e personalidade ousada."),
  modeloDaBase("Frutiger Aero", "frutiger-aero", "Visual brilhante e nostálgico com toques de azul e verde."),
  modeloDaBase("Terminal Mono", "terminal-mono", "Estética monoespaçada para marcas técnicas e digitais."),
  modeloDaBase("Neon Cyberpunk", "neon-cyberpunk", "Fundo escuro com detalhes neon de alto impacto."),
  modeloDaBase("8-Bit Retro", "8-bit-retro", "Estilo retrô pixelado para marcas criativas e geeks."),
];

/** Modo que a prévia mostra: o pedido, se o modelo tiver; senão o dele. */
export function modoDisponivel(modelo: Modelo, pedido: Modo | null): Modo {
  return pedido && modelo.paletas[pedido] ? pedido : modelo.modoInicial;
}

export function paletaDe(modelo: Modelo, modo: Modo): Paleta {
  return modelo.paletas[modo] ?? modelo.paletas[modelo.modoInicial] ?? INOVA_CLARO;
}
