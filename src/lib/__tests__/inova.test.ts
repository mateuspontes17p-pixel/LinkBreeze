import { describe, it, expect } from "vitest";
import { ajustarEndereco, problemaDoEndereco } from "@/lib/inova/endereco";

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
});
