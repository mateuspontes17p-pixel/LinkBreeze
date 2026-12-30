/**
 * Inova Link — página pública no modelo lista (desenho do Linkfolio).
 * Avatar, nome, @ e descrição no topo e os links largos, um embaixo do
 * outro, com o logo de cada rede. Cores e letra são as da marca.
 */
import type { ListaConfig } from "@/lib/inova/modelo-pagina";

export function ModeloLista({ config }: { config: ListaConfig }) {
  return (
    <main
      data-modelo="inova-link"
      style={{ minHeight: "100vh", background: "#F4F1EA", color: "#1B2A24", padding: "40px 16px 56px", fontFamily: "var(--lb-font-plus-jakarta), system-ui, sans-serif" }}
    >
      <div style={{ maxWidth: 540, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 28 }}>
          {config.avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.avatarSrc}
              alt={config.avatarAlt || config.fullName}
              width={96}
              height={96}
              style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover", margin: "0 auto 14px" }}
            />
          ) : null}
          <h1 style={{ fontFamily: "var(--lb-font-outfit), system-ui, sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: "-0.035em", margin: 0 }}>
            {config.fullName}
          </h1>
          {config.alias ? <p style={{ margin: "4px 0 0", color: "#4D5E57" }}>@{config.alias.replace(/^@/, "")}</p> : null}
          {config.metaDescription ? <p style={{ margin: "10px auto 0", maxWidth: 420, color: "#4D5E57" }}>{config.metaDescription}</p> : null}
        </header>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {config.socialNetworks.map((r) => (
            <li key={`${r.url}|${r.title}`}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 16px",
                  background: "#FFFFFF",
                  border: "1px solid #D8D2C5",
                  borderRadius: 12,
                  color: "inherit",
                  textDecoration: "none",
                  boxShadow: "0 1px 2px rgba(27,42,36,.05), 0 10px 30px -14px rgba(27,42,36,.25)",
                }}
              >
                {r.iconSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.iconSrc} alt="" width={36} height={36} style={{ width: 36, height: 36, objectFit: "contain", flexShrink: 0 }} />
                ) : null}
                <span style={{ display: "block", minWidth: 0 }}>
                  <strong style={{ display: "block", fontSize: 15 }}>{r.title}</strong>
                  {r.description ? <span style={{ display: "block", fontSize: 13, color: "#4D5E57" }}>{r.description}</span> : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
