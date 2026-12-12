import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { runNarratologistWithOpenRouterOrLocal } from "@/lib/openrouter-narratologist";
import {
  AI_MODELS,
  type ChapterItem,
  type NarrativeVoice,
  type NarratologistTask,
  type StoryBible,
  type TheoreticalFrameworkId,
} from "@/types/editorial";

const VALID_TASKS = new Set<NarratologistTask>([
  "suggest_themes",
  "build_editorial_plan",
  "write_paragraph_options",
  "write_chapter",
  "write_scene",
  "continue_chapter",
  "rewrite_sjuzhet",
  "analyze_structure",
  "evaluate_character",
  "consult",
]);

const VALID_FRAMEWORKS = new Set<TheoreticalFrameworkId>([
  "mckee_egri",
  "todorov",
  "vogler_campbell",
  "genette",
  "propp",
  "barthes",
  "kishotenketsu",
  "truby",
]);

const VALID_VOICES = new Set<NarrativeVoice>([
  "tercera_estrecha",
  "primera_contenida",
  "cronica_memoria",
]);

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }

    const body = (await request.json()) as {
      task?: NarratologistTask;
      framework?: TheoreticalFrameworkId;
      voice?: NarrativeVoice;
      model?: string;
      settingGuatemala?: boolean;
      novelTitle?: string;
      premise?: string;
      controllingIdea?: string;
      structureModel?: string;
      chapters?: ChapterItem[];
      activeChapter?: ChapterItem | null;
      storyBible?: StoryBible;
      instruction?: string;
      targetCharacterName?: string;
      authorInterests?: string;
      genre?: string;
    };

    const task: NarratologistTask =
      body.task && VALID_TASKS.has(body.task)
        ? body.task
        : "write_paragraph_options";
    const framework: TheoreticalFrameworkId =
      body.framework && VALID_FRAMEWORKS.has(body.framework)
        ? body.framework
        : "mckee_egri";
    const voice: NarrativeVoice =
      body.voice && VALID_VOICES.has(body.voice)
        ? body.voice
        : "tercera_estrecha";
    const model =
      typeof body.model === "string" && body.model.trim()
        ? body.model.trim()
        : AI_MODELS[0].id;

    const result = await runNarratologistWithOpenRouterOrLocal(
      {
        task,
        framework,
        voice,
        settingGuatemala: body.settingGuatemala !== false,
        novelTitle: (body.novelTitle ?? "Sin título").trim(),
        premise: (body.premise ?? "").trim(),
        controllingIdea: (body.controllingIdea ?? "").trim(),
        structureModel: (
          body.structureModel ?? "Tres actos (McKee / Todorov)"
        ).trim(),
        chapters: Array.isArray(body.chapters) ? body.chapters : [],
        activeChapter: body.activeChapter ?? null,
        storyBible: body.storyBible ?? {
          structural: {
            controllingIdea: "",
            structureModel: "",
            actSetup: "",
            actConfrontation: "",
            actResolution: "",
            tensionCurve: "",
            informationAsymmetry: "",
            structuralIssues: [],
            frameworkCitations: [],
          },
          characters: [],
          debts: [],
          lossMap: [],
          witnessObjects: [],
        },
        instruction: (body.instruction ?? "").trim(),
        targetCharacterName: body.targetCharacterName,
        authorInterests: (body.authorInterests ?? "").trim(),
        genre: (body.genre ?? "").trim(),
      },
      model
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/narratologist error:", err);
    return NextResponse.json(
      { error: "No se pudo ejecutar la consulta narratológica." },
      { status: 500 }
    );
  }
}
