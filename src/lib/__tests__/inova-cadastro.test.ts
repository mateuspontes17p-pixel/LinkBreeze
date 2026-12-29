import { describe, expect, it } from "vitest";

import { arrumarWhatsapp, conferirCadastro } from "@/lib/inova/cadastro";
import { temaDoModelo } from "@/lib/inova/tema-da-conta";
import { MODELOS } from "@/lib/inova/modelos";

const BOM = { endereco: "Papelaria da Bia", email: "Bia@Exemplo.com ", whatsapp: "(43) 99999-0000", senha: "segredo123" };

describe("cadastro do Inova Link: campos", () => {
  it("arruma endereço, e-mail e WhatsApp", () => {
    expect(conferirCadastro(BOM)).toEqual({
      ok: true,
      dados: { endereco: "papelaria-da-bia", email: "bia@exemplo.com", whatsapp: "5543999990000", senha: "segredo123" },
    });
  });

  it("aceita o número já com 55 e recusa o que não é do Brasil", () => {
    expect(arrumarWhatsapp("+55 43 3333-4444")).toBe("554333334444");
    expect(arrumarWhatsapp("12345")).toBeNull();
    expect(arrumarWhatsapp("00 99999-0000")).toBeNull();
  });

  it.each([
    ["endereco", { endereco: "login" }],
    ["endereco", { endereco: "1234" }],
    ["email", { email: "sem-arroba" }],
    ["email", { email: `${"a".repeat(60)}@exemplo.com` }],
    ["whatsapp", { whatsapp: "999" }],
    ["senha", { senha: "curta1" }],
    ["senha", { senha: "somenteletras" }],
  ])("aponta o campo %s com problema", (campo, troca) => {
    expect(conferirCadastro({ ...BOM, ...troca })).toMatchObject({ ok: false, campo });
  });
});

describe("cadastro do Inova Link: tema do modelo", () => {
  it("todo modelo da vitrine tem um tema", () => {
    for (const modelo of MODELOS) expect(temaDoModelo(modelo.slug).name).toBeTruthy();
    expect(temaDoModelo("minimal-light").backgroundValue).toBeTruthy();
    expect(temaDoModelo("inexistente").name).toBe("Verde-Esmeralda");
  });
});
