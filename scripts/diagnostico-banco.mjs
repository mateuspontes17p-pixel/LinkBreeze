// TEMPORÁRIO: roda no build do teste da Vercel, só com leituras, para saber qual
// jeito de ligar no banco não trava. Não imprime endereço, usuário nem senha.
// Sai do código junto com a correção.
import pg from "pg";
import postgres from "postgres";

if (process.env.VERCEL_ENV !== "preview") process.exit(0);

const endereco = new URL(process.env.DATABASE_URL);
const linha = (t) => console.log(`[banco-teste] ${t}`);
linha(`porta ${endereco.port || "5432"}, pooler: ${endereco.hostname.endsWith("pooler.supabase.com") ? "sim" : "não"}`);

const comPorta = (porta) => {
  const u = new URL(endereco);
  u.port = String(porta);
  return u.toString();
};
const SQL = 'select "value" from "inovalink"."settings" where "inovalink"."settings"."key" = $1 limit $2';
const prazo = (ms, p) => {
  let r;
  return Promise.race([p, new Promise((_, nao) => (r = setTimeout(() => nao(new Error("sem resposta")), ms)))]).finally(() => clearTimeout(r));
};

async function medir(nome, rodar) {
  const inicio = Date.now();
  try {
    await prazo(12_000, rodar());
    linha(`${nome}: ok em ${Date.now() - inicio} ms`);
  } catch (e) {
    linha(`${nome}: ${e.code || e.message.slice(0, 80)} depois de ${Date.now() - inicio} ms`);
  }
}

async function comPostgresJs(rotulo, url, extra) {
  const novo = () => postgres(url, { prepare: false, connect_timeout: 8, ...extra });
  const um = (c, i) => c.unsafe(SQL, [`chave-${i}`, 1]).values();
  let c = novo();
  await medir(`${rotulo}, 1 consulta`, () => um(c, 0));
  await medir(`${rotulo}, 6 em fila`, async () => {
    for (let i = 0; i < 6; i++) await um(c, i);
  });
  await medir(`${rotulo}, 12 juntas`, () => Promise.all(Array.from({ length: 12 }, (_, i) => um(c, i))));
  await c.end({ timeout: 1 }).catch(() => {});
  c = novo();
  await medir(`${rotulo}, transação`, () =>
    c.begin(async (t) => {
      await t.unsafe(SQL, ["a", 1]);
      await t.unsafe(SQL, ["b", 1]);
    }),
  );
  await c.end({ timeout: 1 }).catch(() => {});
}

async function comPg(rotulo, url) {
  const pool = new pg.Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 8_000 });
  pool.on("error", () => {});
  const um = (i) => pool.query(SQL, [`chave-${i}`, 1]);
  await medir(`${rotulo}, 1 consulta`, () => um(0));
  await medir(`${rotulo}, 6 em fila`, async () => {
    for (let i = 0; i < 6; i++) await um(i);
  });
  await medir(`${rotulo}, 12 juntas`, () => Promise.all(Array.from({ length: 12 }, (_, i) => um(i))));
  await medir(`${rotulo}, transação`, async () => {
    const c = await pool.connect();
    try {
      await c.query("begin");
      await c.query(SQL, ["a", 1]);
      await c.query(SQL, ["b", 1]);
      await c.query("rollback");
    } finally {
      c.release();
    }
  });
  await prazo(3_000, pool.end()).catch(() => {});
}

await comPostgresJs("postgres.js como está", endereco.toString(), { max: 5, max_pipeline: 1 });
await comPg("pg", endereco.toString());
await comPostgresJs("postgres.js pela porta 5432", comPorta(5432), { max: 3 });
await comPg("pg pela porta 5432", comPorta(5432));
process.exit(0);
