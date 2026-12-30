import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mocks = vi.hoisted(() => ({
  donoDeTeste: vi.fn(async () => ({ id: 1, username: "dono-de-teste" })),
}));

vi.mock("@/server/inova/dono-de-teste", () => ({ donoDeTeste: mocks.donoDeTeste }));
vi.mock("@/lib/auth", () => ({
  buildSessionCookie: vi.fn(async () => ({
    name: "lb_session",
    value: "abc",
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60,
  })),
}));

import { NextRequest } from "next/server";
import { GET } from "@/app/api/entrada-de-teste/route";

const TESTE = "inovalink-git-ramo-time.vercel.app";

function pedir(host: string, caminho = "") {
  return GET(new NextRequest(`https://${host}/api/entrada-de-teste${caminho}`, { headers: { host } }));
}

describe("entrada sem senha do teste", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllEnvs());

  it("entra e cai no painel no endereço de teste", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const res = await pedir(TESTE);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/dashboard");
    expect(res.headers.get("set-cookie")).toContain("lb_session=abc");
  });

  it("nunca vale em produção", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const res = await pedir(TESTE);
    expect(res.status).toBe(404);
    expect(mocks.donoDeTeste).not.toHaveBeenCalled();
  });

  it("não vale fora da Vercel nem em domínio nosso", async () => {
    vi.stubEnv("VERCEL_ENV", "");
    expect((await pedir(TESTE)).status).toBe(404);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await pedir("link.exemplo.com.br")).status).toBe(404);
    expect(mocks.donoDeTeste).not.toHaveBeenCalled();
  });

  it("não manda para fora do site", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const res = await pedir(TESTE, "?de=//outro.exemplo.com");
    expect(res.headers.get("location")).toBe("/dashboard");
  });
});
