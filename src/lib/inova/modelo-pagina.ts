/**
 * Inova Link — Fase 2 do painel: o modelo que desenha a página da lojista.
 *
 * Uma página = um modelo:
 *  - "bento": grade de blocos publicada pelo editor do OpenBento
 *    (bento.inovavitrine.online). O JSON é o `SiteData` do OpenBento.
 *  - "inova-link": lista no desenho do Linkfolio, publicada pelo editor da
 *    lista. O JSON é o `UserConfigType` do Linkfolio (nome, @, foto, texto, redes).
 *
 * Tudo que chega de um editor é tratado como não confiável: validado aqui,
 * com limites de tamanho e só URLs https/relativas e cores CSS simples,
 * antes de ir ao banco ou à página pública.
 */
import { z } from "zod";
import { CLASSE_FUNDO, CLASSE_TEXTO } from "./cores-bento";

export const MODELOS = ["bento", "inova-link"] as const;
export type Modelo = (typeof MODELOS)[number];

/** Só https://, http:// ou caminho do próprio site. Nada de javascript: ou data:. */
const urlSegura = z
  .string()
  .max(2048)
  .refine((v) => /^\/[^/]/.test(v) || /^https?:\/\//i.test(v), "URL precisa ser https://, http:// ou caminho do site");

/** Foto enviada no editor: só png/jpeg/webp em base64 (SVG e HTML ficam de fora), com teto por imagem. */
const imagemDados = z
  .string()
  .max(350_000)
  .regex(/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i, "Imagem inválida");

/** Endereço de imagem: URL segura ou a imagem enviada no editor. */
const imagemSegura = z.union([urlSegura, imagemDados]);

const imagemOuVazia = z.union([z.literal(""), imagemSegura]);

/** Cor CSS simples (#hex, rgb[a](), hsl[a]() ou nome) sem url(), ; ou chaves. */
const corCss = z
  .string()
  .max(120)
  .refine(
    (v) => /^#[0-9a-f]{3,8}$/i.test(v) || /^(rgb|hsl)a?\([\d\s.,%/-]+\)$/i.test(v) || /^[a-z]{3,20}$/i.test(v),
    "Cor inválida",
  );

/** Fundo CSS: cor ou degradê linear/radial feito só de cores. */
const fundoCss = z
  .string()
  .max(400)
  .refine(
    (v) =>
      !/url\s*\(|expression|;|[{}<>\\]/i.test(v) &&
      (/^#[0-9a-f]{3,8}$/i.test(v) ||
        /^(rgb|hsl)a?\([\d\s.,%/-]+\)$/i.test(v) ||
        /^[a-z]{3,20}$/i.test(v) ||
        /^(linear|radial)-gradient\([#a-z0-9\s.,%()/-]+\)$/i.test(v)),
    "Fundo inválido",
  );

const texto = (max: number) => z.string().max(max);

// ───────────────────────── Bento (OpenBento) ─────────────────────────

export const TIPOS_BLOCO_BENTO = ["LINK", "TEXT", "MEDIA", "SOCIAL", "SOCIAL_ICON", "MAP", "SPACER"] as const;

const blocoBento = z.object({
  id: z.string().min(1).max(80),
  type: z.enum(TIPOS_BLOCO_BENTO),
  title: texto(200).optional(),
  content: texto(2048).optional(), // URL ou texto, conforme o tipo
  subtext: texto(400).optional(),
  imageUrl: imagemOuVazia.optional(),
  colSpan: z.number().int().min(1).max(9),
  rowSpan: z.number().int().min(1).max(50),
  gridColumn: z.number().int().min(1).max(9).optional(),
  gridRow: z.number().int().min(1).max(500).optional(),
  customBackground: fundoCss.optional(),
  /** Cor do cartão no formato do editor (`bg-red-500`, `bg-[#1B2A24]`, degradê). */
  color: z.string().max(120).regex(CLASSE_FUNDO, "Cor inválida").optional(),
  /** Cor do texto no formato do editor (`text-white`, `text-gray-900`, `text-[#1B2A24]`, `text-brand`). */
  textColor: z.string().max(40).regex(CLASSE_TEXTO, "Cor de texto inválida").optional(),
  /** Enquadramento da imagem do cartão, em % (0 a 100). */
  mediaPosition: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
  socialPlatform: texto(40).optional(),
  socialHandle: texto(200).optional(),
});

export const bentoSchema = z.object({
  profile: z.object({
    name: texto(120),
    bio: texto(600).default(""),
    avatarUrl: imagemOuVazia.default(""),
    theme: z.enum(["light", "dark"]).default("light"),
    primaryColor: z.string().max(40).default("gray"),
    backgroundColor: corCss.optional(),
    backgroundImage: imagemOuVazia.optional(),
    backgroundBlur: z.number().min(0).max(40).optional(),
    avatarStyle: z
      .object({
        shape: z.enum(["circle", "square", "rounded"]).default("circle"),
        shadow: z.boolean(),
        border: z.boolean(),
        borderColor: corCss,
        borderWidth: z.number().min(0).max(12),
      })
      .partial()
      .optional(),
  }),
  blocks: z.array(blocoBento).max(200),
});
export type BentoConfig = z.infer<typeof bentoSchema>;

// ───────────────────────── Inova Link (lista, Linkfolio) ─────────────────────────

export const ICONES_LISTA = ["instagram", "whatsapp", "youtube", "facebook", "pinterest", "tiktok", "x", "loja", "proprio"] as const;

/** Arquivo do editor da lista (apps/inovalink-painel, `arquivo` versão 2). */
export const listaSchema = z.object({
  modelo: z.literal("lista").optional(),
  versao: z.number().int().optional(),
  nome: texto(80).min(1),
  arroba: texto(60).default(""),
  foto: z.union([z.literal(""), imagemDados]).default(""),
  textos: z.boolean().default(true),
  fundo: z
    .object({
      imagem: z.union([z.literal(""), imagemDados]).default(""),
      escurecer: z.number().min(0).max(80).default(20),
      desfoque: z.number().min(0).max(30).default(0),
    })
    .optional(),
  links: z
    .array(
      z.object({
        titulo: texto(80),
        descricao: texto(140).default(""),
        url: urlSegura,
        icone: z.enum(ICONES_LISTA).default("loja"),
        imagem: z.union([z.literal(""), imagemDados]).default(""),
        grupo: z.enum(["socialnetwork", "website", "project"]).default("socialnetwork"),
      }),
    )
    .max(30),
});
export type ListaConfig = z.infer<typeof listaSchema>;

/** Limite do JSON bruto vindo do editor (imagens em data: só png/jpeg/webp, com teto por imagem). */
export const TAMANHO_MAXIMO_CONFIG = 1_500_000;

export type ResultadoConfig =
  | { ok: true; modelo: "bento"; config: BentoConfig }
  | { ok: true; modelo: "inova-link"; config: ListaConfig }
  | { ok: false; erro: string };

/** Valida a configuração publicada por um editor e diz de que modelo ela é. */
export function validarConfigDoModelo(modelo: unknown, bruto: unknown): ResultadoConfig {
  if (modelo !== "bento" && modelo !== "inova-link") return { ok: false, erro: "Modelo desconhecido" };
  let tamanho = 0;
  try {
    tamanho = JSON.stringify(bruto)?.length ?? 0;
  } catch {
    return { ok: false, erro: "Configuração ilegível" };
  }
  if (tamanho === 0 || tamanho > TAMANHO_MAXIMO_CONFIG) return { ok: false, erro: "Configuração grande demais ou vazia" };
  const r = modelo === "bento" ? bentoSchema.safeParse(bruto) : listaSchema.safeParse(bruto);
  if (!r.success) {
    const i = r.error.issues[0];
    return { ok: false, erro: `Configuração inválida em ${i.path.join(".") || "raiz"}: ${i.message}` };
  }
  return modelo === "bento"
    ? { ok: true, modelo, config: r.data as BentoConfig }
    : { ok: true, modelo, config: r.data as ListaConfig };
}

/** Lê o JSON guardado no banco; devolve null se não houver ou se estiver estragado. */
export function lerConfigGuardada(
  modelo: string,
  json: string | null,
): Exclude<ResultadoConfig, { ok: false }> | null {
  if (!json) return null;
  try {
    const r = validarConfigDoModelo(modelo, JSON.parse(json));
    return r.ok ? r : null;
  } catch {
    return null;
  }
}

/** Origens (https) permitidas a publicar, por modelo, vindas do ambiente. */
export function origemDoEditor(modelo: Modelo, env: Record<string, string | undefined> = process.env): string {
  const bruto = modelo === "bento" ? env.NEXT_PUBLIC_EDITOR_BENTO_URL : env.NEXT_PUBLIC_EDITOR_LISTA_URL;
  const padrao = modelo === "bento" ? "https://bento.inovavitrine.online" : "https://inovavitrine.online";
  try {
    const u = new URL(bruto || padrao);
    return u.protocol === "https:" ? u.origin : new URL(padrao).origin;
  } catch {
    return new URL(padrao).origin;
  }
}

/** Caminho do editor dentro da origem de cada modelo (o da lista é a /inovalink-admin do site principal). */
export const CAMINHO_DO_EDITOR: Record<Modelo, string> = {
  bento: "/editor.html",
  "inova-link": "/inovalink-admin/lista.html",
};
