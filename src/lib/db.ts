import { Pool, type QueryResult, type QueryResultRow } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __escritorPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __escritorSchemaReady: Promise<void> | undefined;
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL no está configurada. Defínela en Vercel o en .env.local para conectar con Neon PostgreSQL."
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!global.__escritorPgPool) {
    const connectionString = getDatabaseUrl();
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    global.__escritorPgPool = new Pool({
      connectionString,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }
  return global.__escritorPgPool;
}

export async function ensureSchema(): Promise<void> {
  if (!global.__escritorSchemaReady) {
    global.__escritorSchemaReady = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          preferred_model TEXT NOT NULL DEFAULT 'nvidia/nemotron-3.5-super-vl:free',
          preferred_voice TEXT NOT NULL DEFAULT 'tercera_estrecha',
          last_novel_id TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS novels (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          premise TEXT NOT NULL DEFAULT '',
          controlling_idea TEXT NOT NULL DEFAULT '',
          structure_model TEXT NOT NULL DEFAULT 'Tres actos (McKee / Field)',
          setting_guatemala BOOLEAN NOT NULL DEFAULT TRUE,
          chapters_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          active_chapter_id TEXT,
          story_bible_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          closure_checks_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          word_count INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_novels_user_updated
          ON novels (user_id, updated_at DESC);

        CREATE TABLE IF NOT EXISTS novel_versions (
          id TEXT PRIMARY KEY,
          novel_id TEXT NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          note TEXT NOT NULL DEFAULT '',
          title TEXT NOT NULL,
          chapters_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          word_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_novel_versions_novel_created
          ON novel_versions (novel_id, created_at DESC);
      `);
    })().catch((err) => {
      global.__escritorSchemaReady = undefined;
      throw err;
    });
  }
  return global.__escritorSchemaReady;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  await ensureSchema();
  return getPool().query<T>(text, params);
}
