import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Conexão com o Supabase. A conexão só é aberta na primeira consulta, então o
 * `next build` funciona sem banco. `prepare: false` é o que o pooler do
 * Supabase em modo transação exige.
 */
const endereco = process.env.DATABASE_URL ?? "postgres://sem-banco:sem-banco@127.0.0.1:1/sem-banco";

const cliente = postgres(endereco, {
  max: Number(process.env.DATABASE_POOL_MAX ?? 5),
  prepare: false,
  idle_timeout: 20,
  connect_timeout: 10,
  connection: { search_path: "inovalink" },
});

export const db = drizzle(cliente, { schema });
export { schema };
