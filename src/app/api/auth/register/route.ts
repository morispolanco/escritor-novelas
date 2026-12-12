import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import {
  attachSessionCookie,
  hashPassword,
  makeId,
  normalizeEmail,
} from "@/lib/auth";
import { buildSampleProjectPayload } from "@/lib/sample-project";
import { AI_MODELS } from "@/types/editorial";

function countChaptersWords(chapters: { content: string }[]): number {
  return chapters.reduce((acc, ch) => {
    const trimmed = ch.content.trim();
    if (!trimmed) return acc;
    return acc + trimmed.split(/\s+/).length;
  }, 0);
}

export async function POST(request: Request) {
  try {
    await ensureSchema();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = (body.name ?? "").trim();
    const email = normalizeEmail(body.email ?? "");
    const password = body.password ?? "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Escribe tu nombre de autor (al menos 2 caracteres)." },
        { status: 400 }
      );
    }
    if (!email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Introduce un correo electrónico válido." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const pool = getPool();
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1 LIMIT 1",
      [email]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese correo." },
        { status: 409 }
      );
    }

    const userId = makeId("usr");
    const novelId = makeId("nov");
    const versionId = makeId("ver");
    const passwordHash = hashPassword(password);
    const sample = buildSampleProjectPayload();
    const wc = countChaptersWords(sample.chapters);
    const defaultModel = AI_MODELS[0].id;

    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, preferred_model, preferred_voice, last_novel_id)
       VALUES ($1, $2, $3, $4, $5, 'tercera_estrecha', $6)`,
      [userId, name, email, passwordHash, defaultModel, novelId]
    );

    await pool.query(
      `INSERT INTO novels (
         id, user_id, title, premise, controlling_idea, structure_model,
         setting_guatemala, chapters_json, active_chapter_id,
         story_bible_json, closure_checks_json, word_count
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb, '{}'::jsonb, $11)`,
      [
        novelId,
        userId,
        sample.title,
        sample.premise,
        sample.controlling_idea,
        sample.structure_model,
        sample.setting_guatemala,
        JSON.stringify(sample.chapters),
        sample.chapters[0]?.id ?? null,
        JSON.stringify(sample.story_bible),
        wc,
      ]
    );

    await pool.query(
      `INSERT INTO novel_versions (id, novel_id, user_id, note, title, chapters_json, word_count)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`,
      [
        versionId,
        novelId,
        userId,
        "Arranque inicial (Narratólogo + Manual v1.8)",
        sample.title,
        JSON.stringify(sample.chapters),
        wc,
      ]
    );

    const response = NextResponse.json(
      {
        user: {
          id: userId,
          name,
          email,
          preferred_model: defaultModel,
          preferred_voice: "tercera_estrecha",
          last_novel_id: novelId,
          created_at: new Date().toISOString(),
        },
        openrouterConfigured: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
      },
      { status: 201 }
    );

    attachSessionCookie(response, { userId, email });
    return response;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { error: "No se pudo crear la cuenta. Verifica la conexión con PostgreSQL." },
      { status: 500 }
    );
  }
}
