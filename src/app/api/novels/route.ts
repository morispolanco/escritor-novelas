import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import { getAuthenticatedUser, makeId } from "@/lib/auth";
import { buildSampleProjectPayload } from "@/lib/sample-project";
import type { ChapterItem, ClosureChecks, StoryBible } from "@/types/editorial";

function countChaptersWords(chapters: ChapterItem[]): number {
  return chapters.reduce((acc, ch) => {
    const t = (ch.content ?? "").trim();
    return acc + (t ? t.split(/\s+/).length : 0);
  }, 0);
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query(
      `SELECT id, title, premise, word_count,
              jsonb_array_length(chapters_json) AS chapter_count,
              updated_at, created_at
       FROM novels
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [user.id]
    );
    return NextResponse.json({ novels: res.rows });
  } catch (err) {
    console.error("GET /api/novels error:", err);
    return NextResponse.json(
      { error: "No se pudo cargar la biblioteca de novelas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
      story_bible_json?: StoryBible;
      closure_checks_json?: ClosureChecks;
      useSample?: boolean;
    };

    const sample = buildSampleProjectPayload();
    const now = new Date().toISOString();
    const chapters: ChapterItem[] =
      body.useSample
        ? sample.chapters
        : Array.isArray(body.chapters_json) && body.chapters_json.length > 0
          ? body.chapters_json
          : [
              {
                id: makeId("cap"),
                number: 1,
                title: "Capítulo 1. Inicio",
                summary: "",
                content: "",
                updatedAt: now,
              },
            ];

    const storyBible: StoryBible =
      body.story_bible_json && typeof body.story_bible_json === "object"
        ? body.story_bible_json
        : body.useSample
          ? sample.story_bible
          : {
              structural: {
                controllingIdea: body.controlling_idea ?? "",
                structureModel:
                  body.structure_model ?? "Tres actos (McKee / Todorov)",
                actSetup: "",
                actConfrontation: "",
                actResolution: "",
                tensionCurve: "",
                informationAsymmetry: "",
                structuralIssues: [],
                frameworkCitations: ["McKee", "Todorov", "Genette"],
              },
              characters: [],
              debts: [],
              lossMap: [],
              witnessObjects: [],
            };

    const title = (body.title ?? (body.useSample ? sample.title : "Nueva novela")).trim() || "Nueva novela";
    const premise = (body.premise ?? (body.useSample ? sample.premise : "")).trim();
    const controllingIdea = (
      body.controlling_idea ??
      storyBible.structural.controllingIdea ??
      ""
    ).trim();
    const structureModel = (
      body.structure_model ??
      storyBible.structural.structureModel ??
      "Tres actos (McKee / Todorov)"
    ).trim();
    const settingGuatemala =
      typeof body.setting_guatemala === "boolean"
        ? body.setting_guatemala
        : true;
    const wc = countChaptersWords(chapters);
    const novelId = makeId("nov");

    const pool = getPool();
    const inserted = await pool.query(
      `INSERT INTO novels (
         id, user_id, title, premise, controlling_idea, structure_model,
         setting_guatemala, chapters_json, active_chapter_id,
         story_bible_json, closure_checks_json, word_count
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb, $11::jsonb, $12)
       RETURNING *`,
      [
        novelId,
        user.id,
        title,
        premise,
        controllingIdea,
        structureModel,
        settingGuatemala,
        JSON.stringify(chapters),
        chapters[0]?.id ?? null,
        JSON.stringify(storyBible),
        JSON.stringify(body.closure_checks_json ?? {}),
        wc,
      ]
    );

    await pool.query("UPDATE users SET last_novel_id = $1 WHERE id = $2", [
      novelId,
      user.id,
    ]);

    return NextResponse.json({ novel: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST /api/novels error:", err);
    return NextResponse.json(
      { error: "No se pudo crear la novela." },
      { status: 500 }
    );
  }
}
