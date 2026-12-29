import { describe, it, expect } from "vitest";
import { MODELOS, modoDisponivel, paletaDe } from "@/lib/inova/modelos";
import { ajustarEndereco, problemaDoEndereco, urlDoCadastro } from "@/lib/inova/endereco";

describe("Inova Link: modelos da vitrine", () => {
  it("traz os 14 modelos na ordem da especificação, abrindo no Verde-Esmeralda", () => {
    expect(MODELOS.map((m) => m.slug)).toEqual([
      "verde-esmeralda",
      "bento",
      "linkfolio",
      "minimal-light",
      "editorial-paper",
      "pastel-soft",
      "aurora",
      "glassmorphism",
      "retro-sunset",
      "brutalist",
      "frutiger-aero",
      "terminal-mono",
      "neon-cyberpunk",
      "8-bit-retro",
    ]);
    expect(MODELOS[0].destaque).toBe(true);
    expect(MODELOS[0].modoInicial).toBe("escuro");
  });

  it("monta uma paleta completa para cada modo oferecido", () => {
    for (const modelo of MODELOS) {
      for (const paleta of Object.values(modelo.paletas)) {
        for (const [campo, valor] of Object.entries(paleta)) {
          expect(valor, `${modelo.slug}.${campo}`).toBeTruthy();
          expect(valor, `${modelo.slug}.${campo}`).not.toContain("undefined");
        }
      }
      expect(paletaDe(modelo, modelo.modoInicial)).toBeTruthy();
    }
  });

  it("só troca de modo quando o modelo tem os dois", () => {
    const bento = MODELOS[1];
    const brutalist = MODELOS.find((m) => m.slug === "brutalist")!;
    expect(modoDisponivel(bento, "escuro")).toBe("escuro");
    expect(modoDisponivel(brutalist, "escuro")).toBe("claro");
    expect(modoDisponivel(bento, null)).toBe("claro");
  });
});

describe("Inova Link: endereço da loja", () => {
  it("ajusta o que a pessoa digita", () => {
    expect(ajustarEndereco("  Papelaria São João")).toBe("papelaria-sao-joao");
    // o hífen do fim fica enquanto a pessoa digita; o envio tira
    expect(ajustarEndereco("papelaria ")).toBe("papelaria-");
    expect(ajustarEndereco("Ateliê_da.Bia!!")).toBe("atelie-da-bia");
    expect(ajustarEndereco("a".repeat(50))).toHaveLength(30);
  });

  it("recusa vazio, curto, hífen nas pontas e nomes do sistema", () => {
    for (const ruim of ["", "ab", "-loja", "loja-", "login", "cadastro", "api"]) {
      expect(problemaDoEndereco(ruim), ruim).not.toBeNull();
    }
    expect(problemaDoEndereco("papelaria-botanica")).toBeNull();
  });

  it("leva endereço e modelo para o cadastro", () => {
    expect(urlDoCadastro("minha-loja", "bento")).toBe("/cadastro?handle=minha-loja&tema=bento");
    expect(urlDoCadastro()).toBe("/cadastro");
  });
});
