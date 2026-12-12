export type NarrativeVoice =
  | "tercera_estrecha"
  | "primera_contenida"
  | "cronica_memoria";

export type TheoreticalFrameworkId =
  | "mckee_egri"
  | "todorov"
  | "vogler_campbell"
  | "genette"
  | "propp"
  | "barthes"
  | "kishotenketsu"
  | "truby";

export type NarratologistTask =
  | "write_chapter"
  | "write_scene"
  | "continue_chapter"
  | "rewrite_sjuzhet"
  | "analyze_structure"
  | "evaluate_character"
  | "consult";

export interface ChapterItem {
  id: string;
  number: number;
  title: string;
  summary: string;
  content: string;
  updatedAt: string;
}

export interface NarrativeDebt {
  id: string;
  promise: string;
  plantedIn: string;
  payoffTarget: string;
  status: "open" | "paid";
}

export interface LossMapItem {
  id: string;
  whatIsLost: string;
  whoKnows: string;
  whenKnown: string;
  effect: string;
}

export interface StructuralAnalysis {
  controllingIdea: string;
  structureModel: string;
  actSetup: string;
  actConfrontation: string;
  actResolution: string;
  tensionCurve: string;
  informationAsymmetry: string;
  structuralIssues: string[];
  frameworkCitations: string[];
}

export interface CharacterArc {
  id: string;
  name: string;
  role: string;
  arcType: "Transformative" | "Steadfast" | "Flat" | "Tragic" | "Comedic";
  arcTypeLabel: string;
  framework: string;
  want: string;
  need: string;
  ghostWound: string;
  lieBelieved: string;
  ordinaryWorld: string;
  catalyst: string;
  midpointShift: string;
  darkNight: string;
  transformation: string;
}

export interface StoryBible {
  structural: StructuralAnalysis;
  characters: CharacterArc[];
  debts: NarrativeDebt[];
  lossMap: LossMapItem[];
  witnessObjects: string[];
}

export interface ClosureChecks {
  [key: string]: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  preferred_model: string;
  preferred_voice: NarrativeVoice;
  last_novel_id: string | null;
  created_at: string;
}

export interface NovelSummary {
  id: string;
  title: string;
  premise: string;
  word_count: number;
  chapter_count: number;
  updated_at: string;
  created_at: string;
}

export interface NovelRecord {
  id: string;
  user_id: string;
  title: string;
  premise: string;
  controlling_idea: string;
  structure_model: string;
  setting_guatemala: boolean;
  chapters_json: ChapterItem[];
  active_chapter_id: string | null;
  story_bible_json: StoryBible;
  closure_checks_json: ClosureChecks;
  word_count: number;
  updated_at: string;
  created_at: string;
}

export interface NovelVersionRecord {
  id: string;
  novel_id: string;
  user_id: string;
  note: string;
  title: string;
  chapters_json: ChapterItem[];
  word_count: number;
  created_at: string;
}

export interface StyleAuditFinding {
  category: string;
  section: string;
  excerpt: string;
  explanation: string;
  suggestion?: string;
}

export interface NarratologistResponse {
  source: "openrouter" | "local";
  model: string;
  fallbackReason?: string;
  task: NarratologistTask;
  frameworkUsed: string;
  diagnosis: string;
  generatedTitle?: string;
  generatedProse?: string;
  structuralNotes: string[];
  narrativeDebtsUpdate: string[];
  styleAudit: StyleAuditFinding[];
  updatedStructural?: Partial<StructuralAnalysis>;
  suggestedCharacter?: Partial<CharacterArc>;
}

export interface UndoSnapshot {
  title: string;
  premise: string;
  chapters: ChapterItem[];
  activeChapterId: string | null;
  storyBible: StoryBible;
  label: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
  actionLabel?: string;
  onAction?: () => void;
}

export const AI_MODELS = [
  {
    id: "nvidia/nemotron-3.5-super-vl:free",
    label: "Nemotron 3.5 Super (gratuito)",
    shortLabel: "Nemotron 3.5",
  },
  {
    id: "google/gemma-4-31b-it:free",
    label: "Gemma 4 31B (gratuito)",
    shortLabel: "Gemma 4 31B",
  },
  {
    id: "upstage/solar-mini-4-5",
    label: "Solar Mini 4.5",
    shortLabel: "Solar Mini 4.5",
  },
] as const;

export const NARRATIVE_VOICES: {
  id: NarrativeVoice;
  label: string;
  hint: string;
}[] = [
  {
    id: "tercera_estrecha",
    label: "Tercera persona estrecha",
    hint: "Focalización interna fija (Genette); pegada a la percepción del personaje sin omnisciencia sentenciosa.",
  },
  {
    id: "primera_contenida",
    label: "Primera persona contenida",
    hint: "Narrador homodiegético sobrio que registra hechos y omite el comentario emocional explícito.",
  },
  {
    id: "cronica_memoria",
    label: "Crónica o memoria literaria",
    hint: "Cadencia reflexiva y precisa, con distancia temporal, rigor léxico y detalle verificable.",
  },
];

export const THEORETICAL_FRAMEWORKS: {
  id: TheoreticalFrameworkId;
  label: string;
  short: string;
  focus: string;
}[] = [
  {
    id: "mckee_egri",
    label: "McKee y Egri (Idea controladora y premisa)",
    short: "McKee / Egri",
    focus: "Idea controladora, premisa moral, carga de valor por escena y giro de expectativa.",
  },
  {
    id: "todorov",
    label: "Todorov (Equilibrio y ruptura)",
    short: "Todorov",
    focus: "Equilibrio inicial, fuerza disruptiva, reconocimiento, reparación y nuevo equilibrio.",
  },
  {
    id: "vogler_campbell",
    label: "Vogler y Campbell (Viaje del héroe)",
    short: "Vogler / Campbell",
    focus: "Mundo ordinario, llamado, umbral, pruebas, cueva profunda, odisea y retorno con elixir.",
  },
  {
    id: "genette",
    label: "Genette (Voz, focalización y tiempo)",
    short: "Genette",
    focus: "Orden temporal (analepsis/prolepsis), duración (escena vs. sumario), modo y focalización.",
  },
  {
    id: "propp",
    label: "Propp (Morfología de funciones)",
    short: "Propp",
    focus: "Esferas de acción (Donante, Auxiliar, Antagonista, Mandatario) y funciones narrativas.",
  },
  {
    id: "barthes",
    label: "Barthes (Cinco códigos semióticos)",
    short: "Barthes",
    focus: "Código hermenéutico (enigmas), proairético (acciones), sémico, simbólico y cultural.",
  },
  {
    id: "kishotenketsu",
    label: "Kishōtenketsu (Estructura en cuatro tiempos)",
    short: "Kishōtenketsu",
    focus: "Introducción (ki), desarrollo (shō), giro lateral sin conflicto frontal (ten) y reconciliación (ketsu).",
  },
  {
    id: "truby",
    label: "Truby (Argumento moral y necesidad)",
    short: "Truby",
    focus: "Debilidad moral, deseo externo frente a necesidad interna, oponente espejo y autorrevelación.",
  },
];
