/**
 * Inova Link — página pública no modelo Bento.
 * Desenha a página como a prévia do editor do OpenBento (apps/bento do
 * clickivenda: PreviewPage + Block): no computador, perfil fixo à esquerda e
 * grade de 9 colunas; no celular, perfil centralizado e grade de 2 colunas.
 * Cada cartão segue o do editor: cor do cartão (`color`) ou fundo próprio,
 * imagem de fundo com degradê e texto branco, ícone da rede nos cartões
 * sociais, texto grande nas notas. O JSON já vem validado por
 * lib/inova/modelo-pagina.ts. Sem JavaScript no cliente.
 */
import type { CSSProperties, ReactNode } from "react";
import { corDoTexto, fundoDaClasse } from "@/lib/inova/cores-bento";
import { ICONES_REDES } from "@/lib/inova/icones-redes";
import type { BentoConfig } from "@/lib/inova/modelo-pagina";

type Bloco = BentoConfig["blocks"][number];
type PerfilBento = BentoConfig["profile"];

const URL_REDE: Record<string, (h: string) => string> = {
  instagram: (h) => `https://instagram.com/${h}`,
  tiktok: (h) => `https://www.tiktok.com/@${h}`,
  facebook: (h) => `https://facebook.com/${h}`,
  whatsapp: (h) => `https://wa.me/${h.replace(/\D/g, "")}`,
  youtube: (h) => `https://www.youtube.com/@${h}`,
  x: (h) => `https://x.com/${h}`,
  pinterest: (h) => `https://www.pinterest.com/${h}/`,
  linkedin: (h) => `https://www.linkedin.com/in/${h}`,
  github: (h) => `https://github.com/${h}`,
  telegram: (h) => `https://t.me/${h}`,
  threads: (h) => `https://www.threads.net/@${h}`,
  twitch: (h) => `https://twitch.tv/${h}`,
  spotify: (h) => `https://open.spotify.com/user/${h}`,
  website: (h) => (/^https?:\/\//i.test(h) ? h : `https://${h}`),
};

const HOSTS_REDE: [string, string][] = [
  ["x.com", "x"], ["twitter.com", "x"], ["instagram.com", "instagram"], ["tiktok.com", "tiktok"],
  ["youtube.com", "youtube"], ["youtu.be", "youtube"], ["github.com", "github"], ["gitlab.com", "gitlab"],
  ["linkedin.com", "linkedin"], ["facebook.com", "facebook"], ["twitch.tv", "twitch"], ["dribbble.com", "dribbble"],
  ["medium.com", "medium"], ["dev.to", "devto"], ["reddit.com", "reddit"], ["pinterest.com", "pinterest"],
  ["threads.net", "threads"], ["bsky.app", "bluesky"], ["substack.com", "substack"], ["patreon.com", "patreon"],
  ["ko-fi.com", "kofi"], ["buymeacoffee.com", "buymeacoffee"], ["snapchat.com", "snapchat"],
  ["discord.gg", "discord"], ["discord.com", "discord"], ["t.me", "telegram"], ["telegram.org", "telegram"],
  ["wa.me", "whatsapp"], ["whatsapp.com", "whatsapp"], ["spotify.com", "spotify"],
];

function redeDaUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const host = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.toLowerCase();
    return HOSTS_REDE.find(([d]) => host === d || host.endsWith(`.${d}`))?.[1];
  } catch {
    return undefined;
  }
}

function hrefDoBloco(b: Bloco): string | null {
  if (b.type === "SOCIAL" || b.type === "SOCIAL_ICON") {
    if (b.content && /^https?:\/\//i.test(b.content)) return b.content;
    const h = (b.socialHandle ?? "").replace(/^@/, "").trim();
    const make = b.socialPlatform ? URL_REDE[b.socialPlatform] : undefined;
    if (!h) return null;
    const u = make ? make(h) : /^https?:\/\//i.test(h) ? h : null;
    return u && /^https?:\/\//i.test(u) ? u : null;
  }
  if ((b.type === "LINK" || b.type === "MEDIA") && b.content && /^https?:\/\//i.test(b.content)) return b.content;
  if (b.type === "MAP" && b.content) return `https://maps.google.com/maps?q=${encodeURIComponent(b.content)}`;
  return null;
}

function IconeRede({ rede, tamanho, cor }: { rede: string | undefined; tamanho: number; cor?: string }) {
  const icone = rede ? ICONES_REDES[rede] : undefined;
  if (!icone) return null;
  return (
    <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} fill={cor ?? icone.cor} aria-hidden="true">
      <path d={icone.d} />
    </svg>
  );
}

// ───── tamanhos: iguais aos do Block.tsx do editor ─────
type Faixa = "xs" | "sm" | "md" | "lg";

function faixaDe(b: Bloco): Faixa {
  const min = Math.min(b.colSpan, b.rowSpan);
  const area = b.colSpan * b.rowSpan;
  if (min <= 1 || area <= 4) return "xs";
  if (min <= 2 || area <= 8) return "sm";
  if (min <= 3 || area <= 12) return "md";
  return "lg";
}

function raioDe(b: Bloco): string {
  const min = Math.min(b.colSpan, b.rowSpan);
  if (min <= 1) return "0.5rem";
  if (min <= 2) return "0.625rem";
  if (min <= 3) return "0.75rem";
  return "0.875rem";
}

const TEXTO: Record<string, Record<Faixa, string>> = {
  tituloNota: { xs: "text-[10px] md:text-sm", sm: "text-xs md:text-base", md: "text-sm md:text-lg lg:text-xl", lg: "text-base md:text-xl lg:text-2xl" },
  titulo: { xs: "text-[9px] md:text-xs", sm: "text-[10px] md:text-sm", md: "text-xs md:text-base", lg: "text-sm md:text-lg" },
  sub: { xs: "text-[7px] md:text-[9px]", sm: "text-[8px] md:text-[10px]", md: "text-[9px] md:text-xs", lg: "text-[10px] md:text-sm" },
  corpo: { xs: "text-[8px] md:text-[10px]", sm: "text-[9px] md:text-xs", md: "text-[10px] md:text-sm", lg: "text-xs md:text-base" },
  sobTitulo: { xs: "text-[8px] md:text-[10px]", sm: "text-[9px] md:text-xs", md: "text-[10px] md:text-sm lg:text-base", lg: "text-xs md:text-base lg:text-lg" },
  sobSub: { xs: "text-[6px] md:text-[8px]", sm: "text-[7px] md:text-[9px]", md: "text-[8px] md:text-[10px]", lg: "text-[9px] md:text-xs" },
};

/** Posição do bloco na grade do celular (2 colunas), como em utils/mobileLayout.ts. */
function layoutCelular(b: Bloco) {
  return {
    colSpan: b.colSpan >= 5 ? 2 : 1,
    rowSpan: b.colSpan >= 3 && b.colSpan < 5 ? Math.max(b.rowSpan, 2) : b.rowSpan,
  };
}

function Cartao({ b }: { b: Bloco }) {
  if (b.type === "SPACER") return <div aria-hidden className="h-full w-full" />;

  const faixa = faixaDe(b);
  const href = hrefDoBloco(b);
  const comImagemFundo = b.type === "LINK" && !!b.imageUrl;
  const imagemMedia = b.type === "MEDIA" && !!b.imageUrl && !comImagemFundo;
  const texto = corDoTexto(b.textColor);
  const rede = b.socialPlatform ?? redeDaUrl(b.content);
  const posicao = b.mediaPosition ?? { x: 50, y: 50 };

  const estilo: CSSProperties = { borderRadius: raioDe(b), color: texto.cor ?? "#111827" };
  if (comImagemFundo) {
    estilo.backgroundImage = `url(${JSON.stringify(b.imageUrl)})`;
    estilo.backgroundSize = "cover";
    estilo.backgroundPosition = `${posicao.x}% ${posicao.y}%`;
  } else {
    estilo.background = b.customBackground ?? fundoDaClasse(b.color) ?? "#ffffff";
  }

  const classe =
    "bento-item group relative block h-full w-full overflow-hidden shadow-sm ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

  let miolo: ReactNode;
  if (b.type === "SOCIAL_ICON") {
    const cor = !b.textColor || texto.marca ? undefined : texto.cor ?? "#374151";
    miolo = (
      <span className="flex h-full w-full items-center justify-center transition-transform group-hover:scale-110">
        <IconeRede rede={rede} tamanho={24} cor={cor} />
      </span>
    );
  } else if (imagemMedia) {
    miolo = (
      <div className="relative h-full w-full overflow-hidden">
        {/\.(mp4|webm|ogg|mov)$/i.test(b.imageUrl ?? "") ? (
          <video
            src={b.imageUrl}
            className="h-full w-full object-cover"
            style={{ objectPosition: `${posicao.x}% ${posicao.y}%` }}
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={b.imageUrl}
            alt={b.title ?? ""}
            loading="lazy"
            className="h-full w-full object-cover"
            style={{ objectPosition: `${posicao.x}% ${posicao.y}%` }}
          />
        )}
        {b.title ? (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 md:p-3">
            <p className={`font-semibold text-white drop-shadow ${TEXTO.sobTitulo[faixa]}`}>{b.title}</p>
            {b.subtext ? <p className={`text-white/80 ${TEXTO.sobSub[faixa]}`}>{b.subtext}</p> : null}
          </div>
        ) : null}
      </div>
    );
  } else if (b.type === "MAP") {
    miolo = (
      <div className="relative flex h-full w-full items-center justify-center bg-gray-100 text-gray-500">
        <span className="px-3 text-center text-xs font-medium">{b.content ?? ""}</span>
        {b.title ? (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 md:p-3">
            <p className={`font-semibold text-white drop-shadow ${TEXTO.sobTitulo[faixa]}`}>{b.title}</p>
          </div>
        ) : null}
      </div>
    );
  } else {
    const nota = b.type === "TEXT";
    const branco = comImagemFundo;
    miolo = (
      <div className="relative z-10 flex h-full flex-col justify-between p-2 md:p-3 lg:p-4">
        {b.type === "SOCIAL" ? (
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg md:h-7 md:w-7 ${
              b.textColor === "text-white" || branco ? "bg-white/20 text-white backdrop-blur-sm" : "bg-gray-100"
            }`}
          >
            <IconeRede
              rede={rede}
              tamanho={14}
              cor={texto.marca ? undefined : b.textColor === "text-white" || branco ? "#ffffff" : "#111827"}
            />
          </div>
        ) : null}
        <div className={nota ? "flex h-full flex-col justify-center" : "mt-auto"}>
          {b.title ? (
            <h3
              className={`font-bold leading-tight tracking-tight ${nota ? `${TEXTO.tituloNota[faixa]} mb-2` : TEXTO.titulo[faixa]} ${
                branco ? "text-white drop-shadow-lg" : ""
              }`}
            >
              {b.title}
            </h3>
          ) : null}
          {b.subtext ? (
            <p className={`${TEXTO.sub[faixa]} mt-1 font-medium ${branco ? "text-white/80 drop-shadow" : "opacity-60"}`}>
              {b.subtext}
            </p>
          ) : null}
          {nota && b.content ? (
            <p className={`${TEXTO.corpo[faixa]} whitespace-pre-wrap opacity-80`}>{b.content}</p>
          ) : null}
        </div>
      </div>
    );
  }

  const sombra =
    comImagemFundo && (b.title || b.subtext) ? (
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-2/3 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
    ) : null;

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classe} style={estilo}>
      {sombra}
      {miolo}
    </a>
  ) : (
    <div className={classe} style={estilo}>
      {sombra}
      {miolo}
    </div>
  );
}

function estiloAvatar(p: PerfilBento): CSSProperties {
  const a = p.avatarStyle;
  // Sem estilo salvo, o editor usa cantos arredondados, sombra e borda branca de 4px.
  const forma = a?.shape ?? "rounded";
  return {
    borderRadius: forma === "circle" ? "9999px" : forma === "square" ? 0 : "1.5rem",
    boxShadow: a?.shadow === false ? "none" : "0 25px 50px -12px rgba(0,0,0,0.15)",
    border: a?.border === false ? "none" : `${a?.borderWidth ?? 4}px solid ${a?.borderColor ?? "#ffffff"}`,
  };
}

function Perfil({ perfil, celular }: { perfil: PerfilBento; celular: boolean }) {
  const avatar = perfil.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={perfil.avatarUrl} alt={perfil.name} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-4xl font-bold text-gray-400">
      {perfil.name.charAt(0)}
    </div>
  );
  return celular ? (
    <div className="flex flex-col items-center p-4 pt-8 text-center">
      <div className="mb-4 h-24 w-24 overflow-hidden bg-gray-100" style={estiloAvatar(perfil)}>
        {avatar}
      </div>
      <h1 className="mb-2 text-2xl font-extrabold leading-none tracking-tight text-gray-900">{perfil.name}</h1>
      <p className="max-w-xs whitespace-pre-wrap text-sm font-medium leading-relaxed text-gray-500">{perfil.bio}</p>
    </div>
  ) : (
    <div className="fixed left-0 top-0 z-10 flex h-screen w-[420px] flex-col items-start justify-center px-12">
      <div className="mb-8 h-40 w-40 overflow-hidden bg-gray-100" style={estiloAvatar(perfil)}>
        {avatar}
      </div>
      <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-gray-900">{perfil.name}</h1>
      <p className="mt-4 whitespace-pre-wrap text-base font-medium leading-relaxed text-gray-500">{perfil.bio || "—"}</p>
    </div>
  );
}

export function ModeloBento({ config }: { config: BentoConfig }) {
  const { profile, blocks } = config;
  const ordenados = [...blocks].sort(
    (a, b) => (a.gridRow ?? 999) - (b.gridRow ?? 999) || (a.gridColumn ?? 999) - (b.gridColumn ?? 999),
  );
  const fundo: CSSProperties = profile.backgroundImage
    ? { backgroundImage: `url(${JSON.stringify(profile.backgroundImage)})`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }
    : { backgroundColor: profile.backgroundColor ?? "#f8fafc" };
  return (
    <main className="relative min-h-screen font-sans" style={fundo} data-modelo="bento">
      {profile.backgroundImage && profile.backgroundBlur ? (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{ backdropFilter: `blur(${profile.backgroundBlur}px)`, WebkitBackdropFilter: `blur(${profile.backgroundBlur}px)` }}
        />
      ) : null}
      <div className="relative z-10">
        <div className="hidden lg:flex">
          <Perfil perfil={profile} celular={false} />
          <div className="ml-[420px] flex-1 p-12 pt-24">
            <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(9, 1fr)", gridAutoRows: "64px" }}>
              {blocks.map((b) => (
                <div
                  key={b.id}
                  style={{
                    gridColumn: b.gridColumn ? `${b.gridColumn} / span ${b.colSpan}` : `span ${b.colSpan}`,
                    gridRow: b.gridRow ? `${b.gridRow} / span ${b.rowSpan}` : `span ${b.rowSpan}`,
                  }}
                >
                  <Cartao b={b} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:hidden">
          <Perfil perfil={profile} celular />
          <div className="p-4">
            <div className="grid pb-8" style={{ gridTemplateColumns: "repeat(2, 1fr)", gridAutoRows: "80px", gap: 12 }}>
              {ordenados.map((b) => {
                const l = layoutCelular(b);
                return (
                  <div key={b.id} style={{ gridColumn: `span ${l.colSpan}`, gridRow: `span ${l.rowSpan}` }}>
                    <Cartao b={b} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
