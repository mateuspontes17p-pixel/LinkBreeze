"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { MODELOS, modoDisponivel, type Modo } from "@/lib/inova/modelos";
import { urlDoCadastro } from "@/lib/inova/endereco";
import { PreviaCelular } from "./PreviaCelular";

/** Seletor que desliza para o lado, com a prévia do celular trocando na hora. */
export function VitrineModelos() {
  const [indice, setIndice] = useState(0);
  const [modoPedido, setModoPedido] = useState<Modo | null>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);

  const modelo = MODELOS[indice];
  const modo = modoDisponivel(modelo, modoPedido);
  const temDoisModos = Boolean(modelo.paletas.claro && modelo.paletas.escuro);

  function escolher(novo: number, focar = false) {
    const i = (novo + MODELOS.length) % MODELOS.length;
    setIndice(i);
    const chip = chips.current[i];
    if (focar) chip?.focus({ preventScroll: true });
    chip?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  function teclado(e: KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      escolher(indice + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      escolher(indice - 1, true);
    }
  }

  return (
    <div className="il-vitrine">
      <div className="il-faixa">
        <button type="button" className="il-seta" aria-label="Modelo anterior" onClick={() => escolher(indice - 1)}>
          ‹
        </button>
        <div className="il-chips" role="tablist" aria-label="Modelos" onKeyDown={teclado}>
          {MODELOS.map((m, i) => (
            <button
              key={m.slug}
              ref={(el) => {
                chips.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={i === indice}
              aria-controls="il-previa"
              tabIndex={i === indice ? 0 : -1}
              className="il-chip"
              onClick={() => escolher(i)}
            >
              {m.nome}
              {m.destaque ? <span className="il-selo">Destaque</span> : null}
            </button>
          ))}
        </div>
        <button type="button" className="il-seta" aria-label="Próximo modelo" onClick={() => escolher(indice + 1)}>
          ›
        </button>
      </div>

      <div id="il-previa" role="tabpanel" className="il-palco">
        {temDoisModos ? (
          <div className="il-modos" role="group" aria-label="Claro ou escuro">
            {(["claro", "escuro"] as const).map((opcao) => (
              <button key={opcao} type="button" aria-pressed={modo === opcao} onClick={() => setModoPedido(opcao)}>
                {opcao === "claro" ? "Claro" : "Escuro"}
              </button>
            ))}
          </div>
        ) : null}
        <PreviaCelular modelo={modelo} modo={modo} />
        <p className="il-legenda" aria-live="polite">
          <strong>{modelo.nome}</strong> · {modelo.perfil}
        </p>
        <Link className="il-botao" href={urlDoCadastro(undefined, modelo.slug)}>
          Usar este modelo na minha loja
        </Link>
      </div>
    </div>
  );
}
