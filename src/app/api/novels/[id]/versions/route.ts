import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import { getAuthenticatedUser, makeId } from "@/lib/auth";
import type { ChapterItem } from "@/types/editorial";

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
      `SELECT * FROM novel_versions
       WHERE novel_id = $1 AND user_id = $2
       ORDER BY created_at DESC`,
      [context.params.id, user.id]
    );
    return NextResponse.json({ versions: res.rows });
  } catch (err) {
    console.error("GET /api/novels/[id]/versions error:", err);
    return NextResponse.json(
      { error: "No se pudo cargar el historial de versiones." },
      { status: 500 }
    );
  }
}

export async function POST(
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
      note?: string;
      title?: string;
      chapters_json?: ChapterItem[];
      word_count?: number;
    };

    const pool = getPool();
    const check = await pool.query(
      "SELECT id FROM novels WHERE id = $1 AND user_id = $2 LIMIT 1",
      [context.params.id, user.id]
    );
    if (check.rows.length === 0) {
      return NextResponse.json({ error: "Novela no encontrada." }, { status: 404 });
    }

    const versionId = makeId("ver");
    const inserted = await pool.query(
      `INSERT INTO novel_versions (id, novel_id, user_id, note, title, chapters_json, word_count)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
       RETURNING *`,
      [
        versionId,
        context.params.id,
        user.id,
        (body.note ?? "").trim() || "Versión guardada",
        (body.title ?? "Sin título").trim(),
        JSON.stringify(Array.isArray(body.chapters_json) ? body.chapters_json : []),
        typeof body.word_count === "number" ? body.word_count : 0,
      ]
    );

    return NextResponse.json({ version: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST /api/novels/[id]/versions error:", err);
    return NextResponse.json(
      { error: "No se pudo guardar la versión." },
      { status: 500 }
    );
  }
}
