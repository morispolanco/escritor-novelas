-- Esquema SQL para Escritor de novelas (Narratólogo + Manual de estilo v1.8)
-- Compatible con Neon PostgreSQL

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
