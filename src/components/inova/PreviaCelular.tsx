import type { CSSProperties } from "react";
import { paletaDe, type Modelo, type Modo } from "@/lib/inova/modelos";

/** Conteúdo de exemplo mostrado em todos os modelos. */
const BLOCOS = [
  { id: "whatsapp", titulo: "Chamar no WhatsApp", detalhe: "Tire dúvidas e faça o pedido" },
  { id: "pix", titulo: "Copiar chave Pix", detalhe: "Sua Loja" },
  { id: "endereco", titulo: "Endereço da loja", detalhe: "Ver no mapa" },
  { id: "instagram", titulo: "Instagram", detalhe: "Novidades da semana" },
  { id: "destaques", titulo: "Destaques", detalhe: "Os preferidos das clientes" },
] as const;

export function variaveisDoModelo(modelo: Modelo, modo: Modo): CSSProperties {
  const p = paletaDe(modelo, modo);
  return {
    "--il-fundo": p.fundo,
    "--il-cartao": p.cartao,
    "--il-borda": p.borda,
    "--il-texto": p.texto,
    "--il-suave": p.textoSuave,
    "--il-titulo": p.titulo,
    "--il-destaque": p.destaqueFundo,
    "--il-destaque-texto": p.destaqueTexto,
    "--il-raio": p.raio,
    "--il-largura-borda": p.larguraBorda,
    "--il-sombra": p.sombra,
    "--il-fonte": p.fonte,
  } as CSSProperties;
}

export function PreviaCelular({ modelo, modo }: { modelo: Modelo; modo: Modo }) {
  return (
    <div className="il-celular" role="img" aria-label={`Modelo ${modelo.nome} no celular`}>
      <div
        className={`il-tela il-arranjo-${modelo.arranjo} il-estilo-${modelo.estilo}`}
        data-modelo={modelo.slug}
        data-modo={modo}
        style={variaveisDoModelo(modelo, modo)}
      >
        <div className="il-avatar">
          {modelo.slug === "verde-esmeralda" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/inova/simbolo-creme.png" alt="" width={34} height={42} />
          ) : (
            <span>SL</span>
          )}
        </div>
        <div className="il-loja">Sua Loja</div>
        <div className="il-bio">Pedidos pelo WhatsApp</div>
        <div className="il-blocos">
          {BLOCOS.map((b) => (
            <div key={b.id} className={`il-bloco il-bloco-${b.id}`}>
              <strong>{b.titulo}</strong>
              <small>{b.detalhe}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
