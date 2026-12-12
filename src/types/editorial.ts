export type NarrativeVoice =
  | "tercera_estrecha"
  | "primera_contenida"
  | "cronica_memoria";

export type NarratologistTask =
  | "suggest_themes"
  | "build_editorial_plan"
  | "write_paragraph_options"
  | "write_chapter"
  | "write_scene"
  | "continue_chapter"
  | "rewrite_sjuzhet"
  | "analyze_structure"
  | "evaluate_character"
  | "consult";

export type TheoreticalFrameworkId =
  | "mckee_egri"
  | "todorov"
  | "vogler_campbell"
  | "genette"
  | "propp"
  | "barthes"
  | "kishotenketsu"
  | "truby";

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
  status: "open" | "paid";
  payoffNote?: string;
  payoffTarget?: string;
}

export interface LossMapItem {
  id: string;
  character?: string;
  loss?: string;
  whatIsLost?: string;
  cost?: string;
  stakes?: string;
  whoKnows?: string;
  whenKnown?: string;
  effect?: string;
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
  arcTypeLabel?: string;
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

export interface ThemePlotSuggestion {
  id: string;
  title: string;
  theme: string;
  premise: string;
  controllingIdea: string;
  lossMap: string;
  witnessObject: string;
  framework: string;
  manualBacking: string;
  whyItFitsAuthor: string;
}

export interface EditorialPlanProposal {
  controllingIdea: string;
  structureModel: string;
  narrativeVoice: NarrativeVoice;
  styleGuidelines: string[];
  guatemalaPolicy: string;
  mentorAuthors: string[];
  emotionalBudget: string;
  actSetup: string;
  actConfrontation: string;
  actResolution: string;
  protagonistArc: {
    name: string;
    role: string;
    want: string;
    need: string;
    ghostWound: string;
    lieBelieved: string;
  };
  chapterOutline: {
    number: number;
    title: string;
    summary: string;
    manualFocus: string;
  }[];
}

export interface ParagraphOption {
  id: string;
  label: string;
  text: string;
  manualRules: string[];
  manualBacking: string;
  narratologicalRole: string;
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
  themeSuggestions?: ThemePlotSuggestion[];
  editorialPlan?: EditorialPlanProposal;
  paragraphOptions?: ParagraphOption[];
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
    id: "openai/gpt-oss-120b:free",
    label: "GPT-OSS 120B (gratuito)",
    shortLabel: "GPT-OSS 120B",
  },
  {
    id: "qwen/qwen3-next-80b-a3b-instruct:free",
    label: "Qwen3 Next 80B (gratuito)",
    shortLabel: "Qwen3 80B",
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct:free",
    label: "Llama 3.3 70B (gratuito)",
    shortLabel: "Llama 3.3 70B",
  },
] as const;

export const NARRATIVE_VOICES: {
  id: NarrativeVoice;
  label: string;
  description: string;
}[] = [
  {
    id: "tercera_estrecha",
    label: "Tercera persona estrecha",
    description:
      "Focalización interna (Genette); solo lo que el personaje percibe, sin adjetivos emocionales.",
  },
  {
    id: "primera_contenida",
    label: "Primera persona contenida",
    description:
      "Testimonio sobrio sin autocompasión ni explicaciones psicológicas (Sábato / Cap. 12).",
  },
  {
    id: "cronica_memoria",
    label: "Crónica o memoria literaria",
    description:
      "Distancia serena, precisión documental (Borges) y el silencio del narrador.",
  },
];

export const THEORETICAL_FRAMEWORKS: {
  id: TheoreticalFrameworkId;
  label: string;
  short: string;
  focus: string;
  summary: string;
}[] = [
  {
    id: "mckee_egri",
    label: "McKee / Egri (Idea controladora y premisa)",
    short: "McKee / Egri",
    focus: "cambio de carga de valor y premisa moral",
    summary:
      "Qué argumenta la historia sobre la experiencia humana y cómo cambia la carga de valor en cada escena.",
  },
  {
    id: "todorov",
    label: "Todorov (Equilibrio → Ruptura → Nuevo equilibrio)",
    short: "Todorov",
    focus: "ruptura del equilibrio y nueva estabilidad",
    summary:
      "Estructura en cinco fases basada en la perturbación del orden y su reparación irreversible.",
  },
  {
    id: "genette",
    label: "Genette (Voz, focalización y orden temporal)",
    short: "Genette",
    focus: "focalización, orden y duración del sjuzhet",
    summary:
      "Control preciso del sjuzhet: analepsis, prolepsis, duración, frecuencia y distancia narrativa.",
  },
  {
    id: "vogler_campbell",
    label: "Vogler / Campbell (Viaje del héroe)",
    short: "Vogler / Campbell",
    focus: "umbrales, pruebas y transformación del héroe",
    summary:
      "Mundo ordinario, llamada, umbral, pruebas, caverna profunda, prueba suprema y regreso con elixir.",
  },
  {
    id: "truby",
    label: "Truby (Argumento moral y deseo vs. necesidad)",
    short: "Truby",
    focus: "argumento moral, debilidad y necesidad",
    summary:
      "Debilidad psicológica y moral, deseo externo, oponente de valor equivalente y autorrevelación.",
  },
  {
    id: "barthes",
    label: "Barthes (Cinco códigos semióticos)",
    short: "Barthes",
    focus: "códigos hermenéutico y proairético",
    summary:
      "Código hermenéutico (enigmas), proairético (acciones), sémico, simbólico y cultural.",
  },
  {
    id: "propp",
    label: "Propp (Morfología y funciones narrativas)",
    short: "Propp",
    focus: "funciones narrativas y roles estructurales",
    summary:
      "Roles estructurales (Donante, Auxiliar, Antagonista, Mandatario) y secuencia de funciones.",
  },
  {
    id: "kishotenketsu",
    label: "Kishōtenketsu (Cuatro movimientos sin choque binario)",
    short: "Kishōtenketsu",
    focus: "giro inesperado (ten) y reconciliación (ketsu)",
    summary:
      "Introducción (ki), desarrollo (shō), giro inesperado (ten) y reconciliación (ketsu).",
  },
];

export const DEFAULT_AUTHOR_PROFILE =
  "Humanismo hispano, filosofía realista y pragmatista, vida y memoria en Guatemala (La Antigua, la capital, imprentas, archivos, universidades y familias), tensión entre tradición y tecnología/IA, dilemas morales concretos sin sermón ni sentimentalismo.";

export const NOVEL_GENRES = [
  "Novela histórica",
  "Novela de aventuras",
  "Novela romántica",
  "Thriller",
  "Novela policiaca / negra",
  "Novela filosófica / de ideas",
  "Novela psicológica",
  "Ficción especulativa",
  "Drama familiar",
] as const;
