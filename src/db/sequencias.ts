import { sql, type SQL } from "drizzle-orm";

/** Tabelas que a restauração de cópia grava com o número (id) já escolhido. */
export const TABELAS_COM_ID_DA_COPIA = ["profile", "links", "link_sections", "themes", "custom_fonts"] as const;

/**
 * Depois de gravar ids prontos, o contador do Postgres continua atrás deles
 * (no SQLite andava sozinho). Acerta o contador para o próximo número livre.
 */
export async function acertarSequencias(executor: { execute: (q: SQL) => PromiseLike<unknown> }) {
  for (const tabela of TABELAS_COM_ID_DA_COPIA) {
    // Nome vem da lista fixa acima, nunca de quem usa o sistema.
    await executor.execute(
      sql.raw(
        `select setval(pg_get_serial_sequence('inovalink.${tabela}', 'id'), coalesce((select max(id) from inovalink."${tabela}"), 0) + 1, false)`,
      ),
    );
  }
}
