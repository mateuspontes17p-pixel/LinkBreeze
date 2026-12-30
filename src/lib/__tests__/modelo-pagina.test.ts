import { describe, it, expect } from "vitest";
import { validarConfigDoModelo, lerConfigGuardada, origemDoEditor } from "@/lib/inova/modelo-pagina";

const bentoBom = {
  profile: { name: "Loja da Ana", bio: "Papelaria", avatarUrl: "https://x.example/a.png", theme: "light", primaryColor: "gray" },
  blocks: [
    { id: "b1", type: "LINK", title: "WhatsApp", content: "https://wa.me/5543999999999", colSpan: 3, rowSpan: 2, gridColumn: 1, gridRow: 1 },
    { id: "b2", type: "MEDIA", imageUrl: "/img/x.webp", colSpan: 6, rowSpan: 4, customBackground: "linear-gradient(#fff, #eee)" },
  ],
};
const listaBoa = {
  fullName: "Inova Link",
  alias: "inovaishop",
  avatarSrc: "/a.webp",
  socialNetworks: [{ url: "https://instagram.com/inovaishop", title: "Instagram", description: "Siga", iconSrc: "/i.webp" }],
};

describe("validarConfigDoModelo", () => {
  it("aceita um Bento e uma lista válidos", () => {
    expect(validarConfigDoModelo("bento", bentoBom)).toMatchObject({ ok: true, modelo: "bento" });
    expect(validarConfigDoModelo("inova-link", listaBoa)).toMatchObject({ ok: true, modelo: "inova-link" });
  });
  it("recusa modelo desconhecido e config vazia", () => {
    expect(validarConfigDoModelo("outro", bentoBom).ok).toBe(false);
    expect(validarConfigDoModelo("bento", undefined).ok).toBe(false);
  });
  it("recusa javascript:/data: em imagem e em link", () => {
    const ruim = structuredClone(bentoBom);
    ruim.blocks[1].imageUrl = "javascript:alert(1)";
    expect(validarConfigDoModelo("bento", ruim).ok).toBe(false);
    const lista = structuredClone(listaBoa);
    lista.socialNetworks[0].url = "data:text/html,<script>1</script>";
    expect(validarConfigDoModelo("inova-link", lista).ok).toBe(false);
  });
  it("recusa fundo CSS com url() ou ponto e vírgula", () => {
    const ruim = structuredClone(bentoBom);
    ruim.blocks[1].customBackground = "url(https://x.example/y.png)";
    expect(validarConfigDoModelo("bento", ruim).ok).toBe(false);
    ruim.blocks[1].customBackground = "red; position:fixed";
    expect(validarConfigDoModelo("bento", ruim).ok).toBe(false);
  });
  it("recusa bloco fora da grade de 9 colunas e config gigante", () => {
    const ruim = structuredClone(bentoBom);
    ruim.blocks[0].colSpan = 10;
    expect(validarConfigDoModelo("bento", ruim).ok).toBe(false);
    const grande = structuredClone(bentoBom);
    grande.profile.bio = "x".repeat(600);
    grande.blocks = Array.from({ length: 200 }, (_, i) => ({ id: `b${i}`, type: "TEXT", content: "y".repeat(1500), colSpan: 1, rowSpan: 1 })) as never;
    expect(validarConfigDoModelo("bento", grande).ok).toBe(false);
  });
});

describe("lerConfigGuardada", () => {
  it("devolve null para vazio ou JSON estragado e a config para JSON bom", () => {
    expect(lerConfigGuardada("bento", null)).toBeNull();
    expect(lerConfigGuardada("bento", "{nao e json")).toBeNull();
    expect(lerConfigGuardada("bento", JSON.stringify(bentoBom))?.modelo).toBe("bento");
    expect(lerConfigGuardada("inova-link", JSON.stringify(bentoBom))).toBeNull();
  });
});

describe("origemDoEditor", () => {
  it("usa o padrão e ignora endereço que não é https", () => {
    expect(origemDoEditor("bento", {})).toBe("https://bento.inovavitrine.online");
    expect(origemDoEditor("bento", { NEXT_PUBLIC_EDITOR_BENTO_URL: "http://evil.example" })).toBe("https://bento.inovavitrine.online");
    expect(origemDoEditor("inova-link", { NEXT_PUBLIC_EDITOR_LISTA_URL: "https://l.example/x?y" })).toBe("https://l.example");
  });
});
