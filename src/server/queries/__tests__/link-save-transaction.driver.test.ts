/**
 * Salvar um link e o mapa de /go é uma coisa só: ou grava os dois, ou nenhum.
 */
import { describe, it, expect } from "vitest";
import { db, seedLink } from "./integration-setup";
import { ctaSlugMap, links } from "@/db/schema";
import { eq } from "drizzle-orm";
import { updateLink, getLink } from "@/server/queries";

const botoes = (slug: string) => JSON.stringify([{ id: 1, label: "Ir", url: "https://example.com", slug }]);

describe("link save transaction", () => {
  it("updateLink writes the row and the slug map together", async () => {
    const link = await seedLink({ type: "url" });
    await updateLink(link.id, { title: "Novo", ctaConfig: botoes("promo") });

    expect((await getLink(link.id))?.title).toBe("Novo");
    const mapa = await db.select().from(ctaSlugMap).where(eq(ctaSlugMap.linkId, link.id));
    expect(mapa.map((m) => m.slug)).toEqual(["promo"]);
  });

  it("rolls the link back when the slug already belongs to another link", async () => {
    const dono = await seedLink({ type: "url" });
    await updateLink(dono.id, { ctaConfig: botoes("ocupado") });
    const outro = await seedLink({ type: "url", title: "Antes" });

    await expect(updateLink(outro.id, { title: "Depois", ctaConfig: botoes("ocupado") })).rejects.toThrow();

    const [linha] = await db.select().from(links).where(eq(links.id, outro.id));
    expect(linha.title).toBe("Antes");
  });
});
