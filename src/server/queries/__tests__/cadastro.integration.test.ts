/** Cadastro aberto do Inova Link: conta e página nascem juntas, sem sobrar resto. */
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { db, schema } from "./integration-setup";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers()) }));
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(async () => null),
  hashPassword: vi.fn(async (s: string) => `hashed-${s}`),
  createSession: vi.fn(async () => {}),
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: () => ({ ok: true }) }));

const sessao = vi.mocked((await import("@/lib/auth")).createSession);
const { criarContaAction } = await import("@/server/actions/cadastro");
const { getCapabilitiesForUser, getPageBySlug } = await import("@/server/queries");

function formulario(troca: Record<string, string> = {}) {
  const dados = new FormData();
  const campos = {
    endereco: "papelaria-da-bia",
    email: "bia@exemplo.com",
    whatsapp: "43999990000",
    senha: "segredo123",
    tema: "verde-esmeralda",
    ...troca,
  };
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor);
  return dados;
}

const contas = () => db.select().from(schema.users);

beforeEach(() => sessao.mockClear());

describe("criarContaAction", () => {
  it("cria a conta sem poder de administrador, publica a página e entra", async () => {
    await expect(criarContaAction(formulario({ aceitaContato: "on" }))).resolves.toEqual({ ok: true });

    const conta = (await contas()).find((u) => u.username === "bia@exemplo.com")!;
    expect(conta.whatsapp).toBe("5543999990000");
    expect(conta.contatoOkEm).not.toBeNull();
    expect((await getCapabilitiesForUser(conta.id)).caps).toMatchObject({
      manageAccounts: false,
      manageInstance: false,
    });

    const pagina = (await getPageBySlug("papelaria-da-bia"))!;
    expect(pagina).toMatchObject({ userId: conta.id, isPublished: true, isDefault: false });
    const [tema] = await db.select().from(schema.themes).where(eq(schema.themes.id, pagina.themeId!));
    expect(tema.name).toBe("Verde-Esmeralda");
    expect(sessao).toHaveBeenCalledWith(conta.id, "bia@exemplo.com");
  });

  it("sem marcar o aceite, fica sem permissão de contato", async () => {
    await criarContaAction(formulario({ endereco: "atelie-lia", email: "lia@exemplo.com" }));
    const conta = (await contas()).find((u) => u.username === "lia@exemplo.com")!;
    expect(conta.contatoOkEm).toBeNull();
  });

  it("não deixa repetir e-mail nem endereço, e não sobra conta pela metade", async () => {
    const antes = (await contas()).length;
    await expect(criarContaAction(formulario({ endereco: "outro-nome" }))).resolves.toMatchObject({
      ok: false,
      campo: "email",
    });
    await expect(criarContaAction(formulario({ email: "outra@exemplo.com" }))).resolves.toMatchObject({
      ok: false,
      campo: "endereco",
    });
    expect((await contas()).length).toBe(antes);
    expect(sessao).not.toHaveBeenCalled();
  });
});
