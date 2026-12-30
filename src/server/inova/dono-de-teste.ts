/** O dono usado na entrada sem senha do teste. SAI ANTES DE IR PRO AR. */
import { randomBytes } from "node:crypto";

import { hashPassword } from "@/lib/auth";
import { arrumarUsuario } from "@/lib/inova/cadastro";
import { createFirstUser, ensureDefaultPage, getPrimeiroDono, getUserCount } from "@/server/queries";

/** Senha que ninguém conhece: a conta de teste só entra pelo endereço de teste. */
export function senhaQueNinguemSabe(): string {
  return `${randomBytes(24).toString("base64url")}Aa1`;
}

/** O primeiro administrador que existir. Numa base vazia, cria um. */
export async function donoDeTeste(): Promise<{ id: number; username: string } | null> {
  if ((await getUserCount()) === 0) {
    const nome = arrumarUsuario(process.env.ADMIN_USERNAME || "dono-de-teste");
    await createFirstUser(nome, await hashPassword(senhaQueNinguemSabe()));
  }
  const dono = await getPrimeiroDono();
  if (dono) await ensureDefaultPage();
  return dono;
}
