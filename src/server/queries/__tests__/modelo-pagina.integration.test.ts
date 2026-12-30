/** Integração: a página guarda o modelo e o JSON publicado (Fase 2 do painel). */
import { describe, it, expect } from "vitest";
import "./integration-setup";
import { seedPage } from "./integration-setup";
import { getPageById, updatePage } from "@/server/queries";
import { lerConfigGuardada } from "@/lib/inova/modelo-pagina";

describe("[integration] modelo da página", () => {
  it("começa no desenho de hoje (inova-link, sem config)", async () => {
    const p = await seedPage({ slug: "modelo-novo", title: "Nova", isDefault: false });
    const lida = await getPageById(p.id);
    expect(lida?.model).toBe("inova-link");
    expect(lida?.modelConfig).toBeNull();
  });
  it("grava e relê o bento publicado, e o modelo pode voltar", async () => {
    const p = await seedPage({ slug: "modelo-bento", title: "B", isDefault: false });
    const cfg = { profile: { name: "B", bio: "", avatarUrl: "", theme: "light", primaryColor: "gray" }, blocks: [] };
    await updatePage(p.id, { model: "bento", modelConfig: JSON.stringify(cfg) });
    const lida = await getPageById(p.id);
    expect(lida?.model).toBe("bento");
    expect(lerConfigGuardada(lida!.model, lida!.modelConfig)?.modelo).toBe("bento");
    await updatePage(p.id, { model: "inova-link" });
    const volta = await getPageById(p.id);
    expect(volta?.modelConfig).not.toBeNull(); // a config do outro modelo não se perde
    expect(lerConfigGuardada(volta!.model, volta!.modelConfig)).toBeNull(); // mas não é lida como lista
  });
});
