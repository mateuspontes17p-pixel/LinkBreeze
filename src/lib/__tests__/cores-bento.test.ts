import { describe, expect, it } from "vitest";
import { corDoTexto, fundoDaClasse } from "../inova/cores-bento";
import { validarConfigDoModelo } from "../inova/modelo-pagina";

const base = {
  profile: { name: "Inova Link" },
  blocks: [
    {
      id: "1",
      type: "LINK",
      title: "Instagram",
      content: "https://instagram.com/inovaishop",
      colSpan: 3,
      rowSpan: 3,
      color: "bg-[#1B2A24]",
      textColor: "text-white",
    },
    { id: "2", type: "LINK", title: "Loja", colSpan: 3, rowSpan: 3, color: "bg-white", textColor: "text-[#1B2A24]" },
    { id: "3", type: "SOCIAL", title: "Pinterest", colSpan: 3, rowSpan: 3, color: "bg-red-500", textColor: "text-brand", mediaPosition: { x: 30, y: 70 } },
  ],
};

describe("cores dos blocos do editor", () => {
  it("o formato que o editor envia passa na validação e guarda cor e texto", () => {
    const r = validarConfigDoModelo("bento", base);
    expect(r.ok).toBe(true);
    if (r.ok && r.modelo === "bento") {
      expect(r.config.blocks[0].color).toBe("bg-[#1B2A24]");
      expect(r.config.blocks[1].textColor).toBe("text-[#1B2A24]");
      expect(r.config.blocks[2].mediaPosition).toEqual({ x: 30, y: 70 });
    }
  });

  it("recusa cor com CSS solto ou fora do formato", () => {
    // Montado em pedaços para o Tailwind não ler a classe do teste como CSS real e quebrar o build.
    for (const color of ["bg-red-500; background:url(x)", "url(http://x/y.png)", ["bg-[", "url(x)]"].join(""), "red"]) {
      const r = validarConfigDoModelo("bento", { ...base, blocks: [{ ...base.blocks[0], color }] });
      expect(r.ok, color).toBe(false);
    }
    const r = validarConfigDoModelo("bento", { ...base, blocks: [{ ...base.blocks[0], textColor: "javascript:1" }] });
    expect(r.ok).toBe(false);
  });

  it("traduz classe de fundo e de texto", () => {
    expect(fundoDaClasse("bg-white")).toBe("#ffffff");
    expect(fundoDaClasse("bg-red-500")).toBe("#ef4444");
    expect(fundoDaClasse("bg-[#1B2A24]")).toBe("#1B2A24");
    expect(fundoDaClasse("bg-gradient-to-br from-orange-400 to-rose-400")).toBe("linear-gradient(to bottom right, #fb923c, #fb7185)");
    expect(fundoDaClasse("bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600")).toBe(
      "linear-gradient(to top right, #facc15, #ef4444, #9333ea)",
    );
    expect(fundoDaClasse("bg-desconhecida-999")).toBeUndefined();
    expect(corDoTexto("text-white")).toEqual({ cor: "#ffffff" });
    expect(corDoTexto("text-[#1B2A24]")).toEqual({ cor: "#1B2A24" });
    expect(corDoTexto("text-brand")).toEqual({ marca: true });
    expect(corDoTexto(undefined)).toEqual({});
  });
});
