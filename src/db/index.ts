import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Conexão com o Supabase. A conexão só é aberta na primeira consulta, então o
 * `next build` funciona sem banco.
 *
 * Usa a biblioteca `pg` porque ela manda uma consulta por vez em cada conexão.
 * A `postgres` (postgres.js) enfileirava várias, e o pooler do Supabase em modo
 * transação (porta 6543) deixava as páginas paradas.
 */
const endereco = process.env.DATABASE_URL ?? "postgres://sem-banco:sem-banco@127.0.0.1:1/sem-banco";

const piscina = new Pool({
  connectionString: endereco,
  max: Number(process.env.DATABASE_POOL_MAX ?? 5),
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 8_000,
  query_timeout: 20_000,
});

// Conexão parada que o servidor fecha não pode derrubar o processo.
piscina.on("error", (erro) => console.error(`[banco] Conexão caiu: ${erro.message}`));

export const db = drizzle(piscina, { schema });
export { schema };
