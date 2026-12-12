import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import type { ChapterItem, ClosureChecks, StoryBible } from "@/types/editorial";

function countChaptersWords(chapters: ChapterItem[]): number {
  return chapters.reduce((acc, ch) => {
    const t = (ch.content ?? "").trim();
    return acc + (t ? t.split(/\s+/).length : 0);
  }, 0);
}

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query(
      "SELECT * FROM novels WHERE id = $1 AND user_id = $2 LIMIT 1",
      [context.params.id, user.id]
    );
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Novela no encontrada." }, { status: 404 });
    }
    await pool.query("UPDATE users SET last_novel_id = $1 WHERE id = $2", [
      context.params.id,
      user.id,
    ]);
    return NextResponse.json({ novel: res.rows[0] });
  } catch (err) {
    console.error("GET /api/novels/[id] error:", err);
    return NextResponse.json(
      { error: "No se pudo abrir la novela." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }
    await ensureSchema();
    const body = (await request.json()) as {
      title?: string;
      premise?: string;
      controlling_idea?: string;
      structure_model?: string;
      setting_guatemala?: boolean;
      chapters_json?: ChapterItem[];
      active_chapter_id?: string | null;
      story_bible_json?: StoryBible;
      closure_checks_json?: ClosureChecks;
    };

    const pool = getPool();
    const existingRes = await pool.query(
      "SELECT * FROM novels WHERE id = $1 AND user_id = $2 LIMIT 1",
      [context.params.id, user.id]
    );
    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Novela no encontrada." }, { status: 404 });
    }
    const existing = existingRes.rows[0];

    const nextTitle =
      typeof body.title === "string" ? body.title.trim() || "Sin título" : existing.title;
    const nextPremise =
      typeof body.premise === "string" ? body.premise : existing.premise;
    const nextControllingIdea =
      typeof body.controlling_idea === "string"
        ? body.controlling_idea
        : existing.controlling_idea;
    const nextStructureModel =
      typeof body.structure_model === "string"
        ? body.structure_model
        : existing.structure_model;
    const nextSettingGuate =
      typeof body.setting_guatemala === "boolean"
        ? body.setting_guatemala
        : existing.setting_guatemala;
    const nextChapters: ChapterItem[] = Array.isArray(body.chapters_json)
      ? body.chapters_json
      : existing.chapters_json;
    const nextActiveChapterId =
      body.active_chapter_id !== undefined
        ? body.active_chapter_id
        : existing.active_chapter_id;
    const nextStoryBible =
      body.story_bible_json && typeof body.story_bible_json === "object"
        ? body.story_bible_json
        : existing.story_bible_json;
    const nextClosureChecks =
      body.closure_checks_json && typeof body.closure_checks_json === "object"
        ? body.closure_checks_json
        : existing.closure_checks_json;
    const wc = countChaptersWords(nextChapters);

    const updated = await pool.query(
      `UPDATE novels
       SET title = $1,
           premise = $2,
           controlling_idea = $3,
           structure_model = $4,
           setting_guatemala = $5,
           chapters_json = $6::jsonb,
           active_chapter_id = $7,
           story_bible_json = $8::jsonb,
           closure_checks_json = $9::jsonb,
           word_count = $10,
           updated_at = NOW()
       WHERE id = $11 AND user_id = $12
       RETURNING *`,
      [
        nextTitle,
        nextPremise,
        nextControllingIdea,
        nextStructureModel,
        nextSettingGuate,
        JSON.stringify(nextChapters),
        nextActiveChapterId,
        JSON.stringify(nextStoryBible),
        JSON.stringify(nextClosureChecks),
        wc,
        context.params.id,
        user.id,
      ]
    );

    return NextResponse.json({ novel: updated.rows[0] });
  } catch (err) {
    console.error("PATCH /api/novels/[id] error:", err);
    return NextResponse.json(
      { error: "No se pudieron guardar los cambios." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }
    await ensureSchema();
    const pool = getPool();
    await pool.query("DELETE FROM novels WHERE id = $1 AND user_id = $2", [
      context.params.id,
      user.id,
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/novels/[id] error:", err);
    return NextResponse.json(
      { error: "No se pudo eliminar la novela." },
      { status: 500 }
    );
  }
}
