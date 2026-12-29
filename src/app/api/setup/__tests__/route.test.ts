import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  getUserCount: vi.fn(async () => 0),
  getUserByUsername: vi.fn(async () => null),
  createFirstUser: vi.fn(async (username: string) => ({ id: 1, username })),
  createSession: vi.fn(async () => {}),
}));

vi.mock("@/server/queries", () => ({
  getUserCount: mocks.getUserCount,
  getUserByUsername: mocks.getUserByUsername,
  createFirstUser: mocks.createFirstUser,
}));
vi.mock("@/lib/auth", () => ({
  hashPassword: vi.fn(async () => "hash"),
  createSession: mocks.createSession,
}));

import { POST } from "@/app/api/setup/route";

function pedir(username: string) {
  return POST(
    new Request("http://local/api/setup", {
      method: "POST",
      body: JSON.stringify({ username, password: "Senha1234" }),
    }) as never,
  );
}

describe("conta do dono", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aceita um e-mail e guarda em minúsculas", async () => {
    const res = await pedir("Dona.Da.Loja@Exemplo.com");
    expect(res.status).toBe(200);
    expect(mocks.createFirstUser).toHaveBeenCalledWith("dona.da.loja@exemplo.com", "hash");
  });

  it("continua aceitando um nome de usuário", async () => {
    const res = await pedir("dono_1");
    expect(res.status).toBe(200);
    expect(mocks.createFirstUser).toHaveBeenCalledWith("dono_1", "hash");
  });

  it("recusa texto que não é e-mail nem nome", async () => {
    const res = await pedir("nome com espaço");
    expect(res.status).toBe(400);
    expect(mocks.createFirstUser).not.toHaveBeenCalled();
  });
});
