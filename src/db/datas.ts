import { sql } from "drizzle-orm";

/**
 * As datas ficam guardadas como texto em UTC ('AAAA-MM-DD HH:MM:SS'), o mesmo
 * formato de antes, para as comparações continuarem valendo.
 */
export const AGORA = sql`to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')`;

/** Só o dia, em UTC. */
export const HOJE = sql`to_char(timezone('utc', now()), 'YYYY-MM-DD')`;

/** O mesmo formato, `dias` atrás. */
export function agoraMenos(dias: number) {
  return sql`to_char(timezone('utc', now()) - make_interval(days => ${dias}::int), 'YYYY-MM-DD HH24:MI:SS')`;
}
