"use client";

/**
 * Inova Link — Fase 2: a página da lojista tem duas entradas, "Bento" e
 * "Inova Link". Cada aba abre o editor ORIGINAL daquele modelo (instância
 * própria, em iframe). Quando a lojista publica no editor, ele manda a
 * configuração por postMessage; o painel valida a origem, grava no banco
 * pela ação do servidor e a página pública passa a desenhar aquele modelo.
 *
 * Contrato da mensagem (versão 1), enviada pelo editor ao `window.parent`:
 *   { source: "inovalink-editor", version: 1, model: "bento" | "inova-link", config: <JSON do modelo> }
 */
import * as React from "react";
import { Button } from "@/components/ui/button";
import { publicarModeloDaPagina, escolherModeloDaPagina } from "@/server/actions/modelo";
import { CAMINHO_DO_EDITOR, type Modelo } from "@/lib/inova/modelo-pagina";

const ABAS: { id: Modelo; rotulo: string; descricao: string }[] = [
  { id: "bento", rotulo: "Bento", descricao: "Grade de blocos: arraste, redimensione e solte." },
  { id: "inova-link", rotulo: "Inova Link", descricao: "Lista clara: avatar, nome, redes com logo e links largos." },
];

export function ModeloEditor({
  pageId,
  slug,
  modeloAtual,
  publicadoBento,
  publicadoLista,
  origens,
}: {
  pageId: number;
  slug: string;
  modeloAtual: Modelo;
  publicadoBento: boolean;
  publicadoLista: boolean;
  origens: Record<Modelo, string>;
}) {
  const [aba, setAba] = React.useState<Modelo>(modeloAtual);
  const [ativo, setAtivo] = React.useState<Modelo>(modeloAtual);
  const [aviso, setAviso] = React.useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const iframe = React.useRef<HTMLIFrameElement>(null);
  const publicado = { bento: publicadoBento, "inova-link": publicadoLista };

  const linkPublico = typeof window === "undefined" ? `/${slug}` : `${window.location.origin}/${slug}`;

  React.useEffect(() => {
    async function aoReceber(ev: MessageEvent) {
      // Só vale a mensagem que vem do iframe aberto, da origem do editor daquela aba.
      if (ev.source !== iframe.current?.contentWindow) return;
      if (ev.origin !== origens[aba]) return;
      const m = ev.data as { source?: string; version?: number; model?: string; config?: unknown } | null;
      if (!m || m.source !== "inovalink-editor" || m.version !== 1 || m.model !== aba) return;
      setAviso(null);
      const r = await publicarModeloDaPagina(pageId, aba, m.config);
      if (r.success) {
        setAtivo(aba);
        setAviso({ tipo: "ok", texto: "Publicado. Sua página já está no ar com este modelo." });
      } else {
        setAviso({ tipo: "erro", texto: r.error });
      }
    }
    window.addEventListener("message", aoReceber);
    return () => window.removeEventListener("message", aoReceber);
  }, [aba, origens, pageId]);

  async function usarEste(m: Modelo) {
    const r = await escolherModeloDaPagina(pageId, m);
    if (r.success) {
      setAtivo(m);
      setAviso({ tipo: "ok", texto: "Modelo trocado." });
    } else setAviso({ tipo: "erro", texto: r.error });
  }

  const origem = origens[aba];
  const src = `${origem}${CAMINHO_DO_EDITOR[aba]}?pagina=${encodeURIComponent(slug)}&painel=${encodeURIComponent(window.location.origin)}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Modelo da página</h1>
          <p className="text-sm text-muted-foreground">
            Escolha um modelo e edite. Uma página usa um modelo por vez; o endereço é sempre o mesmo:{" "}
            <a className="underline" href={`/${slug}`} target="_blank" rel="noopener noreferrer">
              {linkPublico}
            </a>
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => navigator.clipboard?.writeText(linkPublico)}>
          Copiar link
        </Button>
      </div>

      <div role="tablist" aria-label="Modelos" className="flex gap-2">
        {ABAS.map((a) => (
          <button
            key={a.id}
            role="tab"
            type="button"
            aria-selected={aba === a.id}
            onClick={() => setAba(a.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              aba === a.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {a.rotulo}
            {ativo === a.id ? " · no ar" : ""}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{ABAS.find((a) => a.id === aba)?.descricao}</p>

      {aviso ? (
        <p role="status" className={`text-sm ${aviso.tipo === "ok" ? "text-emerald-700" : "text-destructive"}`}>
          {aviso.texto}
        </p>
      ) : null}

      {ativo !== aba && publicado[aba] ? (
        <div>
          <Button type="button" variant="outline" onClick={() => usarEste(aba)}>
            Usar o modelo {ABAS.find((a) => a.id === aba)?.rotulo} que já publiquei
          </Button>
        </div>
      ) : null}

      <iframe
        key={aba}
        ref={iframe}
        src={src}
        title={`Editor ${aba}`}
        className="h-[78vh] w-full rounded-xl border border-border bg-background"
        allow="clipboard-write"
        referrerPolicy="origin"
      />
    </div>
  );
}
