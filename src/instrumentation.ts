/**
 * Next.js Instrumentation: roda uma vez quando o servidor sobe.
 *
 * Só garante a SECRET_KEY. As tabelas ficam no Supabase e são criadas pelos
 * scripts em supabase/, nunca pelo servidor.
 */
export async function register() {
  // Only run in the Node.js runtime — skip the edge runtime entirely.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  await ensureSecretKey();
  void avisarSeOBancoNaoResponder();
}

/** Deixa um erro legível no registro quando o banco não responde. */
async function avisarSeOBancoNaoResponder(): Promise<void> {
  try {
    const [{ db }, { sql }] = await Promise.all([import("@/db"), import("drizzle-orm")]);
    let relogio: ReturnType<typeof setTimeout> | undefined;
    const limite = new Promise<never>((_, recusar) => {
      relogio = setTimeout(() => recusar(new Error("sem resposta em 8 segundos")), 8_000);
    });
    await Promise.race([db.execute(sql`select 1`), limite]).finally(() => clearTimeout(relogio));
  } catch (erro) {
    const causa = erro instanceof Error ? (erro.cause instanceof Error ? erro.cause.message : erro.message) : String(erro);
    console.error(
      `[banco] O banco não respondeu: ${causa}. Confira a DATABASE_URL: pooler de transação do Supabase, porta 6543.`,
    );
  }
}

/**
 * Guarantee that process.env.SECRET_KEY is set.
 *
 * Priority:
 *   1. Already set in the environment (docker-compose SECRET_KEY=, .env, etc.)
 *      → use as-is.
 *   2. A persisted key file exists at <data-dir>/.secret-key → load it.
 *   3. Neither → generate 32 random bytes (hex), persist to <data-dir>/.secret-key.
 *
 * The key file lives next to the SQLite database so it survives container
 * restarts as long as the volume is mounted. This makes LinkBreeze work
 * out-of-the-box with a bare `docker run` command — no SECRET_KEY needed.
 */
export async function ensureSecretKey(): Promise<void> {
  // If the operator provided a key, respect it and never override.
  if (process.env.SECRET_KEY) return;

  const [path, fs, crypto] = await Promise.all([
    import("path"),
    import("fs"),
    import("crypto"),
  ]);

  // Resolve the data directory from DATABASE_PATH (falls back to ./data).
  const dbPath =
    process.env.DATABASE_PATH || path.join(process.cwd(), "data", "linkbreeze.db");
  const dataDir = path.dirname(dbPath);
  const keyFile = path.join(dataDir, ".secret-key");

  try {
    // Try to read an existing key file (persisted from a previous boot).
    if (fs.existsSync(keyFile)) {
      const existing = fs.readFileSync(keyFile, "utf8").trim();
      if (existing.length >= 32) {
        process.env.SECRET_KEY = existing;
        return;
      }
    }
  } catch {
    // Read failed — fall through to generation.
  }

  // Generate a new key and persist it.
  const generated = crypto.randomBytes(32).toString("hex");
  try {
    // Ensure data dir exists (it should — db/index.ts creates it — but be safe).
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(keyFile, generated, { mode: 0o600 });
    console.log(
      `[auth] No SECRET_KEY found — generated and saved to ${keyFile}.\n` +
        "       For production deployments behind a reverse proxy, set a " +
        "fixed SECRET_KEY env var for reproducibility across rebuilds.",
    );
  } catch {
    // Can't persist (read-only volume?). Still inject into the process so the
    // current boot works; it just won't survive a container recreate.
    console.warn(
      `[auth] Could not persist SECRET_KEY to ${keyFile} (volume read-only?). ` +
        "Using an ephemeral key — sessions will not survive a restart.",
    );
  }
  process.env.SECRET_KEY = generated;
}
