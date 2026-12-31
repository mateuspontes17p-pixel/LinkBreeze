/**
 * Inova Link — página pública no modelo Bento.
 * Desenha a grade de 9 colunas do OpenBento a partir do JSON que o editor
 * publicou (já validado em lib/inova/modelo-pagina.ts). Sem JavaScript no
 * cliente; blocos viram links, imagens ou textos.
 */
import type { BentoConfig } from "@/lib/inova/modelo-pagina";

type Bloco = BentoConfig["blocks"][number];

const LINK_REDE: Record<string, (h: string) => string> = {
  instagram: (h) => `https://instagram.com/${h}`,
  tiktok: (h) => `https://www.tiktok.com/@${h}`,
  facebook: (h) => `https://facebook.com/${h}`,
  whatsapp: (h) => `https://wa.me/${h.replace(/\D/g, "")}`,
  youtube: (h) => `https://www.youtube.com/@${h}`,
  x: (h) => `https://x.com/${h}`,
  website: (h) => (/^https?:\/\//i.test(h) ? h : `https://${h}`),
};

function hrefDoBloco(b: Bloco): string | null {
  if (b.type === "SOCIAL" || b.type === "SOCIAL_ICON") {
    const h = (b.socialHandle ?? "").replace(/^@/, "").trim();
    const make = b.socialPlatform ? LINK_REDE[b.socialPlatform] : undefined;
    if (!h) return null;
    const u = make ? make(h) : /^https?:\/\//i.test(h) ? h : null;
    return u && /^https?:\/\//i.test(u) ? u : null;
  }
  if (b.type === "LINK" && b.content && /^https?:\/\//i.test(b.content)) return b.content;
  return null;
}

export function ModeloBento({ config }: { config: BentoConfig }) {
  const { profile, blocks } = config;
  const escuro = profile.theme === "dark";
  const fundo = profile.backgroundColor ?? (escuro ? "#0b0b0c" : "#f5f5f4");
  const texto = escuro ? "#fafaf9" : "#1c1917";
  return (
    <main
      style={{
        minHeight: "100vh",
        background: fundo,
        backgroundImage: profile.backgroundImage ? `url(${JSON.stringify(profile.backgroundImage)})` : undefined,
        backgroundSize: "cover",
        color: texto,
        padding: "32px 16px 56px",
      }}
    >
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 28 }}>
          {profile.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              width={112}
              height={112}
              style={{
                width: 112,
                height: 112,
                objectFit: "cover",
                margin: "0 auto 14px",
                borderRadius: profile.avatarStyle?.shape === "square" ? 0 : profile.avatarStyle?.shape === "rounded" ? 24 : "50%",
              }}
            />
          ) : null}
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>{profile.name}</h1>
          {profile.bio ? <p style={{ margin: "8px auto 0", maxWidth: 520, opacity: 0.75 }}>{profile.bio}</p> : null}
        </header>
        <div
          data-modelo="bento"
          style={{ display: "grid", gridTemplateColumns: "repeat(9, minmax(0, 1fr))", gridAutoRows: "minmax(44px, 9vw)", gap: 10 }}
        >
          {blocks.map((b) => {
            if (b.type === "SPACER") return <div key={b.id} style={estiloGrade(b)} aria-hidden />;
            const href = hrefDoBloco(b);
            const base: React.CSSProperties = {
              ...estiloGrade(b),
              borderRadius: 20,
              overflow: "hidden",
              background: b.customBackground ?? (escuro ? "#1c1c1f" : "#ffffff"),
              color: b.textColor === "text-white" ? "#fff" : b.textColor === "text-black" ? "#000" : texto,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              textDecoration: "none",
              position: "relative",
              boxShadow: "0 1px 2px rgba(0,0,0,.06)",
            };
            const conteudo = (
              <>
                {b.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.imageUrl}
                    alt={b.title ?? ""}
                    loading="lazy"
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : null}
                {b.title || b.subtext || (b.type === "TEXT" && b.content) ? (
                  <span style={{ position: "relative", display: "block" }}>
                    {b.title ? <strong style={{ display: "block", fontSize: 15 }}>{b.title}</strong> : null}
                    {b.type === "TEXT" && b.content ? <span style={{ display: "block", fontSize: 13 }}>{b.content}</span> : null}
                    {b.subtext ? <span style={{ display: "block", fontSize: 12, opacity: 0.75 }}>{b.subtext}</span> : null}
                  </span>
                ) : null}
              </>
            );
            return href ? (
              <a key={b.id} href={href} target="_blank" rel="noopener noreferrer" style={base}>
                {conteudo}
              </a>
            ) : (
              <div key={b.id} style={base}>
                {conteudo}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

function estiloGrade(b: Bloco): React.CSSProperties {
  return {
    gridColumn: b.gridColumn ? `${b.gridColumn} / span ${b.colSpan}` : `span ${b.colSpan}`,
    gridRow: b.gridRow ? `${b.gridRow} / span ${b.rowSpan}` : `span ${b.rowSpan}`,
  };
}
