import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as schema from "@/db/schema";

/** O que o Supabase já traz e o script espera encontrar. */
const BASE_DO_SUPABASE = `
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
`;

/** Toda consulta que o drizzle manda passa por aqui (inclusive em transação). */
export const consultas = { total: 0 };

/** Postgres em memória montado com o mesmo script usado no Supabase. */
export async function criarBancoDeTeste() {
  const cliente = new PGlite();
  await cliente.exec(BASE_DO_SUPABASE);
  await cliente.exec(readFileSync(join(process.cwd(), "supabase", "inovalink.sql"), "utf8"));
  await cliente.exec("set search_path to inovalink, public");
  // As migrações antigas deixavam uma página inicial; os testes contam com ela.
  await cliente.exec("insert into pages (slug, is_default) values ('u', true)");
  const logger = { logQuery: () => void consultas.total++ };
  return { cliente, db: drizzle(cliente, { schema, logger }) };
}
