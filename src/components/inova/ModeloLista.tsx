/**
 * Inova Link — página pública no modelo lista (desenho do Linkfolio).
 * Desenha o arquivo publicado pelo editor da lista: avatar, nome, @ e os
 * links largos, um embaixo do outro, em grupos (Social, Websites), com o
 * logo de cada rede. Cores e letra são as da marca.
 */
/* eslint-disable @next/next/no-img-element -- imagens de lojistas e em data:, fora do otimizador do Next */
import type { ListaConfig } from "@/lib/inova/modelo-pagina";

const ASSETS = `${(process.env.NEXT_PUBLIC_INOVA_ASSETS_URL || "https://inovavitrine.online").replace(/\/$/, "")}/inovalink-admin/assets`;

function iconeDoLink(l: ListaConfig["links"][number]): string {
  if (l.icone === "proprio") return l.imagem || `${ASSETS}/loja.webp`;
  return `${ASSETS}/${l.icone === "tiktok" || l.icone === "x" ? `${l.icone}.svg` : `${l.icone}.webp`}`;
}

const GRUPOS: { id: "socialnetwork" | "website"; titulo: string }[] = [
  { id: "socialnetwork", titulo: "Social" },
  { id: "website", titulo: "Websites" },
];

export function ModeloLista({ config }: { config: ListaConfig }) {
  const fundo = config.fundo?.imagem ? config.fundo : null;
  return (
    <main
      data-modelo="inova-link"
      style={{
        minHeight: "100vh",
        background: fundo
          ? `linear-gradient(rgba(0,0,0,${fundo.escurecer / 100}), rgba(0,0,0,${fundo.escurecer / 100})), url(${JSON.stringify(fundo.imagem)}) center/cover no-repeat fixed`
          : "#F4F1EA",
        color: "#1B2A24",
        padding: "40px 16px 56px",
        fontFamily: "var(--lb-font-plus-jakarta), system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 540, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 28, color: fundo ? "#fff" : undefined }}>
          <img
            src={config.foto || `${ASSETS}/avatar.webp`}
            alt={config.nome}
            width={96}
            height={96}
            style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover", margin: "0 auto 14px" }}
          />
          <h1 style={{ fontFamily: "var(--lb-font-outfit), system-ui, sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: "-0.035em", margin: 0 }}>
            {config.nome}
          </h1>
          {config.arroba ? <p style={{ margin: "4px 0 0", opacity: 0.8 }}>@{config.arroba.replace(/^@/, "")}</p> : null}
        </header>
        {GRUPOS.map((g) => {
          const itens = config.links.filter((l) => l.grupo === g.id);
          if (itens.length === 0) return null;
          return (
            <section key={g.id} style={{ marginBottom: 22 }}>
              <h2 style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 10px", color: fundo ? "#fff" : "#4D5E57" }}>
                {g.titulo}
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                {itens.map((l) => (
                  <li key={`${l.url}|${l.titulo}`}>
                    <a
                      href={l.url}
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
                      <img src={iconeDoLink(l)} alt="" width={36} height={36} style={{ width: 36, height: 36, objectFit: "contain", flexShrink: 0 }} />
                      <span style={{ display: "block", minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 15 }}>{l.titulo}</strong>
                        {config.textos && l.descricao ? <span style={{ display: "block", fontSize: 13, color: "#4D5E57" }}>{l.descricao}</span> : null}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
