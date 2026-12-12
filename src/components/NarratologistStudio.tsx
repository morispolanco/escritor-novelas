"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  FileText,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  NARRATIVE_VOICES,
  NOVEL_GENRES,
  THEORETICAL_FRAMEWORKS,
  type CharacterArc,
  type ChapterItem,
  type EditorialPlanProposal,
  type NarrativeVoice,
  type NarratologistResponse,
  type NarratologistTask,
  type NovelVersionRecord,
  type StoryBible,
  type ThemePlotSuggestion,
  type TheoreticalFrameworkId,
} from "@/types/editorial";

export type StudioTab =
  | "temas"
  | "plan"
  | "parrafos"
  | "estructura"
  | "personajes"
  | "versiones";

interface NarratologistStudioProps {
  activeTab: StudioTab;
  onChangeTab: (tab: StudioTab) => void;
  novelTitle: string;
  premise: string;
  genre: string;
  onChangeGenre: (genre: string) => void;
  activeChapter: ChapterItem | null;
  authorInterests: string;
  onChangeAuthorInterests: (text: string) => void;
  framework: TheoreticalFrameworkId;
  onChangeFramework: (fw: TheoreticalFrameworkId) => void;
  voice: NarrativeVoice;
  onChangeVoice: (voice: NarrativeVoice) => void;
  instruction: string;
  onChangeInstruction: (text: string) => void;
  autoNextParagraph: boolean;
  onToggleAutoNextParagraph: (value: boolean) => void;
  busy: boolean;
  result: NarratologistResponse | null;
  storyBible: StoryBible;
  versions: NovelVersionRecord[];
  onRunTask: (
    overrideTask?: NarratologistTask,
    targetCharacter?: string
  ) => void;
  onAdoptTheme: (suggestion: ThemePlotSuggestion) => void;
  onApplyEditorialPlan: (plan: EditorialPlanProposal) => void;
  onInsertParagraphOption: (text: string, label: string) => void;
  onInsertProseAppend: (prose: string) => void;
  onReplaceChapterProse: (prose: string) => void;
  onCopyText: (text: string) => void;
  onUpdateStoryBible: (next: StoryBible, label: string) => void;
  onRestoreVersion: (version: NovelVersionRecord) => void;
  onDeleteVersion: (version: NovelVersionRecord) => void;
}

function countParagraphsInChapter(ch: ChapterItem | null): number {
  if (!ch || !ch.content.trim()) return 0;
  return ch.content
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
}

export function NarratologistStudio({
  activeTab,
  onChangeTab,
  novelTitle,
  premise,
  genre,
  onChangeGenre,
  activeChapter,
  authorInterests,
  onChangeAuthorInterests,
  framework,
  onChangeFramework,
  voice,
  onChangeVoice,
  instruction,
  onChangeInstruction,
  autoNextParagraph,
  onToggleAutoNextParagraph,
  busy,
  result,
  storyBible,
  versions,
  onRunTask,
  onAdoptTheme,
  onApplyEditorialPlan,
  onInsertParagraphOption,
  onInsertProseAppend,
  onReplaceChapterProse,
  onCopyText,
  onUpdateStoryBible,
  onRestoreVersion,
  onDeleteVersion,
}: NarratologistStudioProps) {
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [editablePlan, setEditablePlan] =
    useState<EditorialPlanProposal | null>(null);
  const [newStyleRule, setNewStyleRule] = useState("");
  const [newMentorAuthor, setNewMentorAuthor] = useState("");

  const [newDebtText, setNewDebtText] = useState("");
  const [newWitnessObj, setNewWitnessObj] = useState("");
  const [newCharName, setNewCharName] = useState("");
  const [newCharRole, setNewCharRole] = useState("");
  const [selectedCharId, setSelectedCharId] = useState<string>(
    storyBible.characters[0]?.id ?? ""
  );

  // Sincroniza el borrador editable cuando llega un nuevo plan editorial
  useEffect(() => {
    if (result?.editorialPlan) {
      setEditablePlan(structuredClone(result.editorialPlan));
    }
  }, [result?.editorialPlan]);

  useEffect(() => {
    if (
      storyBible.characters.length > 0 &&
      !storyBible.characters.some((c) => c.id === selectedCharId)
    ) {
      setSelectedCharId(storyBible.characters[0].id);
    }
  }, [storyBible.characters, selectedCharId]);

  const activeChar =
    storyBible.characters.find((c) => c.id === selectedCharId) ??
    storyBible.characters[0] ??
    null;

  const existingParagraphsCount = countParagraphsInChapter(activeChapter);
  const nextParagraphNumber = existingParagraphsCount + 1;

  // Helpers para editar el plan editorial en el Paso 2
  function patchPlan(patch: Partial<EditorialPlanProposal>) {
    setEditablePlan((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  function patchProtagonist(
    patch: Partial<EditorialPlanProposal["protagonistArc"]>
  ) {
    setEditablePlan((prev) =>
      prev
        ? {
            ...prev,
            protagonistArc: { ...prev.protagonistArc, ...patch },
          }
        : prev
    );
  }

  function updateStyleGuideline(index: number, value: string) {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      const next = [...prev.styleGuidelines];
      next[index] = value;
      return { ...prev, styleGuidelines: next };
    });
  }

  function removeStyleGuideline(index: number) {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        styleGuidelines: prev.styleGuidelines.filter((_, i) => i !== index),
      };
    });
  }

  function addStyleGuideline() {
    if (!newStyleRule.trim()) return;
    setEditablePlan((prev) =>
      prev
        ? {
            ...prev,
            styleGuidelines: [...prev.styleGuidelines, newStyleRule.trim()],
          }
        : prev
    );
    setNewStyleRule("");
  }

  function updateMentorAuthor(index: number, value: string) {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      const next = [...prev.mentorAuthors];
      next[index] = value;
      return { ...prev, mentorAuthors: next };
    });
  }

  function removeMentorAuthor(index: number) {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        mentorAuthors: prev.mentorAuthors.filter((_, i) => i !== index),
      };
    });
  }

  function addMentorAuthor() {
    if (!newMentorAuthor.trim()) return;
    setEditablePlan((prev) =>
      prev
        ? {
            ...prev,
            mentorAuthors: [...prev.mentorAuthors, newMentorAuthor.trim()],
          }
        : prev
    );
    setNewMentorAuthor("");
  }

  function updateOutlineChapter(
    index: number,
    patch: Partial<EditorialPlanProposal["chapterOutline"][number]>
  ) {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      const next = prev.chapterOutline.map((ch, i) =>
        i === index ? { ...ch, ...patch } : ch
      );
      return { ...prev, chapterOutline: next };
    });
  }

  function addOutlineChapter() {
    setEditablePlan((prev) => {
      if (!prev) return prev;
      const nextNum = prev.chapterOutline.length + 1;
      return {
        ...prev,
        chapterOutline: [
          ...prev.chapterOutline,
          {
            number: nextNum,
            title: `Capítulo ${nextNum}. Nueva escena`,
            summary: "",
            manualFocus: "E-2 (acción y concreción), E-19 (cierre con eco)",
          },
        ],
      };
    });
  }

  function removeOutlineChapter(index: number) {
    setEditablePlan((prev) => {
      if (!prev || prev.chapterOutline.length <= 1) return prev;
      const next = prev.chapterOutline
        .filter((_, i) => i !== index)
        .map((ch, i) => ({ ...ch, number: i + 1 }));
      return { ...prev, chapterOutline: next };
    });
  }

  function addDebt() {
    if (!newDebtText.trim()) return;
    onUpdateStoryBible(
      {
        ...storyBible,
        debts: [
          ...storyBible.debts,
          {
            id: `debt_${Date.now()}`,
            promise: newDebtText.trim(),
            plantedIn: activeChapter?.title || "Borrador",
            status: "open",
          },
        ],
      },
      "nueva deuda narrativa"
    );
    setNewDebtText("");
  }

  function toggleDebt(id: string) {
    onUpdateStoryBible(
      {
        ...storyBible,
        debts: storyBible.debts.map((d) =>
          d.id === id
            ? { ...d, status: d.status === "open" ? "paid" : "open" }
            : d
        ),
      },
      "cambio de estado de deuda narrativa"
    );
  }

  function removeDebt(id: string) {
    onUpdateStoryBible(
      {
        ...storyBible,
        debts: storyBible.debts.filter((d) => d.id !== id),
      },
      "eliminar deuda narrativa"
    );
  }

  function addWitnessObject() {
    if (!newWitnessObj.trim()) return;
    onUpdateStoryBible(
      {
        ...storyBible,
        witnessObjects: [...storyBible.witnessObjects, newWitnessObj.trim()],
      },
      "nuevo objeto testigo"
    );
    setNewWitnessObj("");
  }

  function addCharacter() {
    if (!newCharName.trim()) return;
    const created: CharacterArc = {
      id: `char_${Date.now()}`,
      name: newCharName.trim(),
      role: newCharRole.trim() || "Personaje secundario",
      arcType: "Transformative",
      framework: "Truby (Argumento moral) / Vogler",
      want: "",
      need: "",
      ghostWound: "",
      lieBelieved: "",
      ordinaryWorld: "",
      catalyst: "",
      midpointShift: "",
      darkNight: "",
      transformation: "",
    };
    onUpdateStoryBible(
      {
        ...storyBible,
        characters: [...storyBible.characters, created],
      },
      `añadir personaje «${created.name}»`
    );
    setSelectedCharId(created.id);
    setNewCharName("");
    setNewCharRole("");
  }

  function updateCharacter(id: string, patch: Partial<CharacterArc>) {
    onUpdateStoryBible(
      {
        ...storyBible,
        characters: storyBible.characters.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      },
      "actualización de arco de personaje"
    );
  }

  const tabs: { id: StudioTab; label: string; icon: typeof Sparkles }[] = [
    { id: "temas", label: "1. Género", icon: Lightbulb },
    { id: "plan", label: "2. Plan", icon: FileText },
    { id: "parrafos", label: "3. Párrafos", icon: Sparkles },
    { id: "estructura", label: "Biblia", icon: Layers },
    { id: "personajes", label: "Arcos", icon: Users },
    { id: "versiones", label: "Versiones", icon: History },
  ];

  const isCustomGenre =
    genre.trim().length > 0 &&
    !NOVEL_GENRES.some((g) => g.toLowerCase() === genre.trim().toLowerCase());

  return (
    <aside className="lg:col-span-5">
      <div className="sticky top-[68px] flex max-h-[calc(100vh-88px)] flex-col overflow-hidden rounded-2xl border border-piedra bg-hoja shadow-hoja">
        {/* Cabecera de pestañas */}
        <div className="border-b border-piedra bg-pergamino/55 px-2.5 pt-2.5">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-t-xl border-b-2 px-2.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-violeta bg-hoja text-violeta"
                      : "border-transparent text-tinta/65 hover:text-tinta"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* PASO 1 · ELIGE EL GÉNERO → 3 TEMAS Y 3 TÍTULOS */}
          {activeTab === "temas" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violeta/25 bg-violeta/[0.04] p-3.5">
                <p className="text-xs font-semibold text-tinta">
                  Paso 1 · Indica el género de tu novela
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-tinta/70">
                  Solo elige un género. El escritor te propondrá{" "}
                  <strong>tres temas y tres títulos</strong> a partir de tus
                  intereses y experiencias, respaldados en el Manual v1.9.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-tinta/75">
                  Género literario
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {NOVEL_GENRES.map((g) => {
                    const selected =
                      genre.trim().toLowerCase() === g.toLowerCase();
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => onChangeGenre(g)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          selected
                            ? "border-violeta bg-violeta text-white shadow-sm"
                            : "border-piedra bg-white text-tinta/80 hover:border-violeta/45 hover:bg-pergamino/50"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5">
                  <input
                    type="text"
                    value={isCustomGenre ? genre : ""}
                    onChange={(e) => onChangeGenre(e.target.value)}
                    placeholder="O escribe otro género (ej.: novela gótica, distopía, sátira política…)"
                    className="w-full rounded-xl border border-piedra bg-white px-3 py-2 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={busy || !genre.trim()}
                onClick={() => onRunTask("suggest_themes")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violeta px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lightbulb className="h-4 w-4" />
                )}
                <span>
                  {busy
                    ? `Proponiendo 3 temas de ${genre.toLowerCase()}…`
                    : `Proponer 3 temas y 3 títulos (${genre || "elige género"})`}
                </span>
              </button>

              {/* Perfil del autor opcional y plegado por defecto */}
              <div className="rounded-xl border border-piedra/80 bg-pergamino/35 px-3 py-2">
                <button
                  type="button"
                  onClick={() => setShowProfileEditor((v) => !v)}
                  className="flex w-full items-center justify-between text-[11px] font-medium text-tinta/70 hover:text-tinta"
                >
                  <span>
                    Perfil de intereses y experiencias del autor (activo)
                  </span>
                  {showProfileEditor ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {showProfileEditor && (
                  <textarea
                    value={authorInterests}
                    onChange={(e) => onChangeAuthorInterests(e.target.value)}
                    rows={3}
                    className="mt-2 w-full rounded-lg border border-piedra bg-white p-2 text-[11px] leading-relaxed text-tinta outline-none focus:border-violeta"
                  />
                )}
              </div>

              {result?.themeSuggestions &&
                result.themeSuggestions.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs leading-relaxed text-tinta/80">
                      {result.diagnosis}
                    </p>
                    {result.themeSuggestions.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="rounded-xl border border-piedra bg-white p-4 shadow-sm transition hover:border-violeta/40"
                      >
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-violeta">
                            Opción {idx + 1} · {item.theme}
                          </span>
                          <h3 className="manuscript-serif mt-0.5 text-base font-semibold text-tinta">
                            {item.title}
                          </h3>
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-tinta/85">
                          {item.premise}
                        </p>

                        <div className="mt-2.5 space-y-1.5 rounded-lg bg-pergamino/55 p-2.5 text-[11px] text-tinta/80">
                          <p>
                            <strong>Idea controladora:</strong>{" "}
                            {item.controllingIdea}
                          </p>
                          <p>
                            <strong>Mapa de la pérdida:</strong> {item.lossMap}
                          </p>
                          <p>
                            <strong>Objeto testigo:</strong>{" "}
                            {item.witnessObject}
                          </p>
                          <p>
                            <strong>Marco:</strong> {item.framework}
                          </p>
                        </div>

                        <div className="mt-2 rounded-lg border border-emerald-200 bg-salvia/45 p-2.5 text-[11px] text-emerald-950">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <BookMarked className="h-3 w-3" />
                            Respaldo Manual v1.9:
                          </span>{" "}
                          {item.manualBacking}
                        </div>

                        <p className="mt-2 text-[11px] italic text-tinta/65">
                          {item.whyItFitsAuthor}
                        </p>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onAdoptTheme(item)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violeta px-3 py-2 text-xs font-semibold text-white transition hover:bg-violetaOscuro disabled:opacity-55"
                        >
                          <span>Elegir y proponer plan editorial</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}

          {/* PASO 2 · PLAN EDITORIAL EDITABLE */}
          {activeTab === "plan" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violeta/25 bg-violeta/[0.04] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-tinta">
                    Paso 2 · Plan editorial editable (Manual v1.9)
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-violeta">
                    <Pencil className="h-2.5 w-2.5" />
                    Modificable
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-tinta/70">
                  Revisa y edita cualquier apartado del plan antes de crear los
                  capítulos y pasar a la escritura párrafo por párrafo.
                </p>
              </div>

              <div className="rounded-xl border border-piedra bg-white p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-tinta">
                    {novelTitle || "Sin título"}
                  </p>
                  <span className="rounded-full bg-pergamino px-2 py-0.5 text-[10px] font-medium text-tinta/70">
                    {genre}
                  </span>
                </div>
                <p className="mt-1 text-tinta/70">
                  {premise ||
                    "Elige primero un género y uno de los tres temas en la pestaña «1. Género»."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-tinta/65">
                    Marco estructural
                  </label>
                  <select
                    value={framework}
                    onChange={(e) =>
                      onChangeFramework(e.target.value as TheoreticalFrameworkId)
                    }
                    className="mt-1 w-full rounded-xl border border-piedra bg-white px-2.5 py-1.5 text-xs text-tinta outline-none focus:border-violeta"
                  >
                    {THEORETICAL_FRAMEWORKS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-tinta/65">
                    Voz narrativa
                  </label>
                  <select
                    value={voice}
                    onChange={(e) => {
                      const nextVoice = e.target.value as NarrativeVoice;
                      onChangeVoice(nextVoice);
                      if (editablePlan) {
                        patchPlan({ narrativeVoice: nextVoice });
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-piedra bg-white px-2.5 py-1.5 text-xs text-tinta outline-none focus:border-violeta"
                  >
                    {NARRATIVE_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onRunTask("build_editorial_plan")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violeta bg-white px-4 py-2 text-xs font-semibold text-violeta transition hover:bg-violeta/[0.06] disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                <span>
                  {busy
                    ? "Elaborando plan editorial…"
                    : editablePlan
                      ? "Regenerar propuesta de plan editorial"
                      : "Generar plan editorial (Manual v1.9)"}
                </span>
              </button>

              {editablePlan && (
                <div className="space-y-4 rounded-xl border border-piedra bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violeta">
                      Plan editorial editable
                    </span>
                    <span className="rounded-full bg-pergamino px-2 py-0.5 text-[10px] text-tinta/70">
                      {result?.source === "openrouter"
                        ? "OpenRouter"
                        : "Motor local"}
                    </span>
                  </div>

                  {/* Modelo estructural e idea controladora */}
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-tinta/70">
                        Modelo estructural
                      </label>
                      <input
                        type="text"
                        value={editablePlan.structureModel}
                        onChange={(e) =>
                          patchPlan({ structureModel: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-piedra bg-pergamino/25 px-2.5 py-1.5 text-xs text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-tinta/70">
                        Idea controladora (McKee / Egri)
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.controllingIdea}
                        onChange={(e) =>
                          patchPlan({ controllingIdea: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-piedra bg-pergamino/25 p-2 text-xs text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                  </div>

                  {/* Decisiones de estilo v1.9 */}
                  <div className="space-y-2 rounded-lg border border-emerald-200 bg-salvia/35 p-3 text-xs">
                    <p className="font-semibold text-emerald-950">
                      Reglas de estilo del Manual v1.9
                    </p>
                    <div className="space-y-1.5">
                      {editablePlan.styleGuidelines.map((g, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={g}
                            onChange={(e) =>
                              updateStyleGuideline(i, e.target.value)
                            }
                            className="flex-1 rounded-lg border border-emerald-200/90 bg-white px-2.5 py-1 text-[11px] text-tinta outline-none focus:border-violeta"
                          />
                          <button
                            type="button"
                            onClick={() => removeStyleGuideline(i)}
                            className="rounded-md p-1 text-tinta/45 hover:bg-red-50 hover:text-red-700"
                            title="Quitar regla"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newStyleRule}
                          onChange={(e) => setNewStyleRule(e.target.value)}
                          placeholder="Añadir regla de estilo…"
                          className="flex-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                        />
                        <button
                          type="button"
                          onClick={addStyleGuideline}
                          className="rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-1">
                      <label className="block text-[11px] font-medium text-emerald-950">
                        Política de lengua (G-1 a G-10)
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.guatemalaPolicy}
                        onChange={(e) =>
                          patchPlan({ guatemalaPolicy: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-emerald-200 bg-white p-2 text-[11px] text-tinta outline-none focus:border-violeta"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-emerald-950">
                        Presupuesto emocional (Cap. 12)
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.emotionalBudget}
                        onChange={(e) =>
                          patchPlan({ emotionalBudget: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-emerald-200 bg-white p-2 text-[11px] text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                  </div>

                  {/* Maestros faro */}
                  <div className="space-y-1.5 rounded-lg bg-pergamino/55 p-3 text-[11px]">
                    <p className="font-semibold text-tinta">
                      Maestros faro (Cap. 19–20)
                    </p>
                    {editablePlan.mentorAuthors.map((m, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={m}
                          onChange={(e) =>
                            updateMentorAuthor(i, e.target.value)
                          }
                          className="flex-1 rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] text-tinta outline-none focus:border-violeta"
                        />
                        <button
                          type="button"
                          onClick={() => removeMentorAuthor(i)}
                          className="rounded-md p-1 text-tinta/45 hover:bg-red-50 hover:text-red-700"
                          title="Quitar maestro"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newMentorAuthor}
                        onChange={(e) => setNewMentorAuthor(e.target.value)}
                        placeholder="Añadir autor faro…"
                        className="flex-1 rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                      />
                      <button
                        type="button"
                        onClick={addMentorAuthor}
                        className="rounded-lg bg-violeta px-2 py-1 text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Actos I, II, III */}
                  <div className="space-y-2 rounded-lg border border-piedra bg-pergamino/30 p-3 text-[11px]">
                    <p className="font-semibold text-tinta">
                      Arquitectura en tres actos
                    </p>
                    <div>
                      <label className="font-medium text-tinta/70">
                        Acto I · Planteamiento
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.actSetup}
                        onChange={(e) =>
                          patchPlan({ actSetup: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white p-2 text-[11px] text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="font-medium text-tinta/70">
                        Acto II · Confrontación
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.actConfrontation}
                        onChange={(e) =>
                          patchPlan({ actConfrontation: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white p-2 text-[11px] text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="font-medium text-tinta/70">
                        Acto III · Resolución
                      </label>
                      <textarea
                        rows={2}
                        value={editablePlan.actResolution}
                        onChange={(e) =>
                          patchPlan({ actResolution: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white p-2 text-[11px] text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                  </div>

                  {/* Arco del protagonista editable */}
                  <div className="space-y-2 rounded-lg border border-piedra bg-pergamino/35 p-3 text-[11px]">
                    <p className="font-semibold text-tinta">
                      Arco del protagonista
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label className="text-tinta/70">Nombre</label>
                        <input
                          type="text"
                          value={editablePlan.protagonistArc.name}
                          onChange={(e) =>
                            patchProtagonist({ name: e.target.value })
                          }
                          className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                        />
                      </div>
                      <div>
                        <label className="text-tinta/70">Rol</label>
                        <input
                          type="text"
                          value={editablePlan.protagonistArc.role}
                          onChange={(e) =>
                            patchProtagonist({ role: e.target.value })
                          }
                          className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-tinta/70">Deseo externo</label>
                      <input
                        type="text"
                        value={editablePlan.protagonistArc.want}
                        onChange={(e) =>
                          patchProtagonist({ want: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="text-tinta/70">Necesidad interna</label>
                      <input
                        type="text"
                        value={editablePlan.protagonistArc.need}
                        onChange={(e) =>
                          patchProtagonist({ need: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="text-tinta/70">Herida / Fantasma</label>
                      <input
                        type="text"
                        value={editablePlan.protagonistArc.ghostWound}
                        onChange={(e) =>
                          patchProtagonist({ ghostWound: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                      />
                    </div>
                    <div>
                      <label className="text-tinta/70">Mentira inicial</label>
                      <input
                        type="text"
                        value={editablePlan.protagonistArc.lieBelieved}
                        onChange={(e) =>
                          patchProtagonist({ lieBelieved: e.target.value })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] outline-none focus:border-violeta"
                      />
                    </div>
                  </div>

                  {/* Escaleta editable de capítulos */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-tinta">
                        Escaleta de capítulos ({editablePlan.chapterOutline.length})
                      </p>
                      <button
                        type="button"
                        onClick={addOutlineChapter}
                        className="inline-flex items-center gap-1 rounded-lg border border-piedra bg-white px-2 py-1 text-[11px] font-medium text-violeta hover:bg-pergamino"
                      >
                        <Plus className="h-3 w-3" />
                        Añadir capítulo
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {editablePlan.chapterOutline.map((ch, idx) => (
                        <div
                          key={idx}
                          className="space-y-1.5 rounded-lg border border-piedra bg-pergamino/30 p-2.5 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={ch.title}
                              onChange={(e) =>
                                updateOutlineChapter(idx, {
                                  title: e.target.value,
                                })
                              }
                              className="flex-1 rounded-md border border-piedra bg-white px-2 py-1 font-semibold text-tinta outline-none focus:border-violeta"
                            />
                            {editablePlan.chapterOutline.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeOutlineChapter(idx)}
                                className="rounded-md p-1 text-tinta/45 hover:bg-red-50 hover:text-red-700"
                                title="Eliminar capítulo del plan"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={ch.summary}
                            onChange={(e) =>
                              updateOutlineChapter(idx, {
                                summary: e.target.value,
                              })
                            }
                            placeholder="Resumen de lo que ocurre en este capítulo…"
                            className="w-full rounded-md border border-piedra bg-white p-1.5 text-[11px] text-tinta/85 outline-none focus:border-violeta"
                          />
                          <input
                            type="text"
                            value={ch.manualFocus}
                            onChange={(e) =>
                              updateOutlineChapter(idx, {
                                manualFocus: e.target.value,
                              })
                            }
                            placeholder="Foco del Manual v1.9…"
                            className="w-full rounded-md border border-piedra bg-white px-2 py-1 text-[11px] font-medium text-violeta outline-none focus:border-violeta"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onApplyEditorialPlan(editablePlan)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violeta px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-55"
                  >
                    <span>
                      Confirmar plan y empezar a escribir párrafo por párrafo
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PASO 3 · ESCRITURA PÁRRAFO POR PÁRRAFO (3 SUGERENCIAS SIEMPRE) */}
          {activeTab === "parrafos" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violeta/25 bg-violeta/[0.04] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-tinta">
                    Paso 3 · Escribir párrafo por párrafo
                  </p>
                  <span className="rounded-full bg-violeta px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    Siguiente: Párrafo {nextParagraphNumber}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-tinta/70">
                  Capítulo activo:{" "}
                  <strong>{activeChapter?.title || "Sin capítulo"}</strong> (
                  {existingParagraphsCount} párrafo
                  {existingParagraphsCount === 1 ? "" : "s"} escrito
                  {existingParagraphsCount === 1 ? "" : "s"}). Cada paso ofrece{" "}
                  <strong>3 sugerencias</strong> respaldadas en el Manual v1.9.
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-piedra bg-white px-3 py-2 text-[11px] text-tinta/80">
                <input
                  type="checkbox"
                  checked={autoNextParagraph}
                  onChange={(e) => onToggleAutoNextParagraph(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-violeta"
                />
                <span>
                  Al elegir un párrafo, proponer automáticamente 3 opciones para
                  el siguiente
                </span>
              </label>

              <div>
                <label className="block text-[11px] font-medium text-tinta/65">
                  Indicación para el párrafo {nextParagraphNumber} (opcional)
                </label>
                <textarea
                  value={instruction}
                  onChange={(e) => onChangeInstruction(e.target.value)}
                  rows={2}
                  placeholder="Ej.: aparece un sobre cerrado, entra un testigo, o el protagonista calla ante una acusación…"
                  className="mt-1 w-full rounded-xl border border-piedra bg-white p-2.5 text-xs leading-relaxed text-tinta outline-none focus:border-violeta"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onRunTask("write_paragraph_options")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violeta px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>
                  {busy
                    ? `Redactando 3 sugerencias para el párrafo ${nextParagraphNumber}…`
                    : `Proponer 3 sugerencias para el párrafo ${nextParagraphNumber}`}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={busy || !activeChapter?.content.trim()}
                  onClick={() => onRunTask("rewrite_sjuzhet")}
                  className="rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] font-medium text-tinta hover:bg-pergamino disabled:opacity-45"
                >
                  Pulir sjuzhet del capítulo
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRunTask("consult")}
                  className="rounded-lg border border-piedra bg-white px-2.5 py-1 text-[11px] font-medium text-tinta hover:bg-pergamino disabled:opacity-45"
                >
                  Consultar al Narratólogo
                </button>
              </div>

              {/* 3 SUGERENCIAS PARA EL PÁRRAFO */}
              {result?.paragraphOptions &&
                result.paragraphOptions.length > 0 && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-piedra bg-pergamino/55 p-3 text-xs text-tinta/85">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-violeta">
                          {result.frameworkUsed}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-tinta/65">
                          {result.source === "openrouter"
                            ? "OpenRouter"
                            : "Motor local"}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed">{result.diagnosis}</p>
                    </div>

                    {result.paragraphOptions.map((opt, idx) => (
                      <div
                        key={opt.id || idx}
                        className="rounded-xl border border-piedra bg-white p-4 shadow-sm transition hover:border-violeta/45"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-violeta">
                            {opt.label || `Opción ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => onCopyText(opt.text)}
                            className="inline-flex items-center gap-1 rounded-md border border-piedra px-2 py-0.5 text-[10px] text-tinta/70 hover:bg-pergamino"
                          >
                            <Copy className="h-3 w-3" />
                            Copiar
                          </button>
                        </div>

                        <p className="manuscript-serif mt-2.5 whitespace-pre-wrap rounded-lg bg-pergamino/35 p-3 text-[14.5px] leading-[1.8] text-tinta">
                          {opt.text}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {(opt.manualRules ?? []).map((rule) => (
                            <span
                              key={rule}
                              className="rounded-md border border-emerald-200 bg-salvia/60 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-950"
                            >
                              {rule}
                            </span>
                          ))}
                        </div>

                        <p className="mt-2 text-[11px] leading-snug text-tinta/80">
                          <strong>Respaldo Manual v1.9:</strong>{" "}
                          {opt.manualBacking}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug text-tinta/65">
                          <strong>Función narratológica:</strong>{" "}
                          {opt.narratologicalRole}
                        </p>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            onInsertParagraphOption(
                              opt.text,
                              opt.label || `Opción ${idx + 1}`
                            )
                          }
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violeta px-3 py-2 text-xs font-semibold text-white transition hover:bg-violetaOscuro disabled:opacity-55"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            Elegir e insertar como párrafo {nextParagraphNumber}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              {/* Respuesta de consulta o reescritura de sjuzhet */}
              {result &&
                !result.paragraphOptions &&
                (result.task === "rewrite_sjuzhet" ||
                  result.task === "consult" ||
                  result.task === "write_scene" ||
                  result.task === "continue_chapter") && (
                  <div className="space-y-3 rounded-xl border border-piedra bg-white p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-violeta">
                        {result.frameworkUsed}
                      </span>
                      <span className="rounded-full bg-pergamino px-2 py-0.5 text-[10px] text-tinta/65">
                        {result.source === "openrouter"
                          ? "OpenRouter"
                          : "Motor local"}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-tinta/85">
                      {result.diagnosis}
                    </p>
                    {result.generatedProse && (
                      <div className="space-y-2">
                        <div className="manuscript-serif max-h-[260px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-piedra bg-pergamino/35 p-3 text-sm leading-relaxed text-tinta">
                          {result.generatedProse}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onReplaceChapterProse(result.generatedProse!)
                            }
                            className="rounded-lg bg-violeta px-3 py-1.5 text-xs font-medium text-white hover:bg-violetaOscuro"
                          >
                            Reemplazar capítulo activo
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onInsertProseAppend(result.generatedProse!)
                            }
                            className="rounded-lg border border-piedra bg-white px-3 py-1.5 text-xs font-medium text-tinta hover:bg-pergamino"
                          >
                            Añadir al final
                          </button>
                        </div>
                      </div>
                    )}
                    {result.structuralNotes.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-[11px] text-tinta/75">
                        {result.structuralNotes.map((n, i) => (
                          <li key={i}>{n}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* BIBLIA ESTRUCTURAL */}
          {activeTab === "estructura" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-tinta/70">
                  Análisis estructural (Narratólogo)
                </h3>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRunTask("analyze_structure")}
                  className="inline-flex items-center gap-1 rounded-lg bg-violeta/12 px-2.5 py-1 text-[11px] font-medium text-violeta hover:bg-violeta/20 disabled:opacity-50"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Auditar estructura
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="font-medium text-tinta/70">
                    Idea controladora (McKee / Egri)
                  </label>
                  <textarea
                    rows={2}
                    value={storyBible.structural.controllingIdea}
                    onChange={(e) =>
                      onUpdateStoryBible(
                        {
                          ...storyBible,
                          structural: {
                            ...storyBible.structural,
                            controllingIdea: e.target.value,
                          },
                        },
                        "editar idea controladora"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-piedra bg-white p-2 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>
                <div>
                  <label className="font-medium text-tinta/70">
                    Acto I · Planteamiento
                  </label>
                  <textarea
                    rows={2}
                    value={storyBible.structural.actSetup}
                    onChange={(e) =>
                      onUpdateStoryBible(
                        {
                          ...storyBible,
                          structural: {
                            ...storyBible.structural,
                            actSetup: e.target.value,
                          },
                        },
                        "editar acto I"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-piedra bg-white p-2 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>
                <div>
                  <label className="font-medium text-tinta/70">
                    Acto II · Confrontación
                  </label>
                  <textarea
                    rows={2}
                    value={storyBible.structural.actConfrontation}
                    onChange={(e) =>
                      onUpdateStoryBible(
                        {
                          ...storyBible,
                          structural: {
                            ...storyBible.structural,
                            actConfrontation: e.target.value,
                          },
                        },
                        "editar acto II"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-piedra bg-white p-2 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>
                <div>
                  <label className="font-medium text-tinta/70">
                    Acto III · Resolución
                  </label>
                  <textarea
                    rows={2}
                    value={storyBible.structural.actResolution}
                    onChange={(e) =>
                      onUpdateStoryBible(
                        {
                          ...storyBible,
                          structural: {
                            ...storyBible.structural,
                            actResolution: e.target.value,
                          },
                        },
                        "editar acto III"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-piedra bg-white p-2 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>
              </div>

              {/* Deudas narrativas */}
              <div className="rounded-xl border border-piedra bg-pergamino/45 p-3">
                <p className="text-xs font-semibold text-tinta">
                  Deudas narrativas (arma de Chéjov)
                </p>
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newDebtText}
                    onChange={(e) => setNewDebtText(e.target.value)}
                    placeholder="Nueva promesa o enigma…"
                    className="flex-1 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                  />
                  <button
                    type="button"
                    onClick={addDebt}
                    className="rounded-lg bg-violeta px-2.5 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {storyBible.debts.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleDebt(d.id)}
                        className={`flex-1 text-left ${
                          d.status === "paid"
                            ? "text-tinta/45 line-through"
                            : "text-tinta"
                        }`}
                      >
                        {d.promise}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDebt(d.id)}
                        className="text-tinta/40 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Objetos testigo */}
              <div className="rounded-xl border border-piedra bg-pergamino/45 p-3">
                <p className="text-xs font-semibold text-tinta">
                  Objetos testigo (Cap. 13.7)
                </p>
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newWitnessObj}
                    onChange={(e) => setNewWitnessObj(e.target.value)}
                    placeholder="Ej.: un componedor de bronce…"
                    className="flex-1 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                  />
                  <button
                    type="button"
                    onClick={addWitnessObject}
                    className="rounded-lg bg-violeta px-2.5 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {storyBible.witnessObjects.map((obj, idx) => (
                    <span
                      key={`${obj}-${idx}`}
                      className="inline-flex items-center gap-1 rounded-full border border-piedra bg-white px-2.5 py-0.5 text-[11px] text-tinta"
                    >
                      {obj}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ARCOS DE PERSONAJE */}
          {activeTab === "personajes" && (
            <div className="space-y-4">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  placeholder="Nombre del personaje…"
                  className="flex-1 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                />
                <input
                  type="text"
                  value={newCharRole}
                  onChange={(e) => setNewCharRole(e.target.value)}
                  placeholder="Rol"
                  className="w-28 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                />
                <button
                  type="button"
                  onClick={addCharacter}
                  className="rounded-lg bg-violeta px-2.5 py-1.5 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {storyBible.characters.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {storyBible.characters.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCharId(c.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        c.id === activeChar?.id
                          ? "border-violeta bg-violeta text-white"
                          : "border-piedra bg-white text-tinta/80"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}

              {activeChar ? (
                <div className="space-y-2.5 rounded-xl border border-piedra bg-white p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-tinta">
                      {activeChar.name} ({activeChar.role})
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        onRunTask("evaluate_character", activeChar.name)
                      }
                      className="rounded-lg bg-violeta/12 px-2.5 py-1 text-[11px] font-medium text-violeta hover:bg-violeta/20"
                    >
                      Evaluar arco
                    </button>
                  </div>
                  {(
                    [
                      ["want", "Deseo externo"],
                      ["need", "Necesidad interna"],
                      ["ghostWound", "Herida / Fantasma"],
                      ["lieBelieved", "Mentira que cree"],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="text-[11px] font-medium text-tinta/70">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={activeChar[field]}
                        onChange={(e) =>
                          updateCharacter(activeChar.id, {
                            [field]: e.target.value,
                          })
                        }
                        className="mt-0.5 w-full rounded-lg border border-piedra bg-pergamino/25 px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-tinta/60">
                  Añade un personaje o aplica un plan editorial en «2. Plan».
                </p>
              )}
            </div>
          )}

          {/* VERSIONES */}
          {activeTab === "versiones" && (
            <div className="space-y-2.5">
              {versions.length === 0 ? (
                <p className="text-xs text-tinta/60">
                  Aún no has guardado puntos de control en el historial.
                </p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-piedra bg-white p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-tinta">
                        {v.note || v.title}
                      </p>
                      <p className="text-[11px] text-tinta/55">
                        {v.word_count} palabras ·{" "}
                        {new Date(v.created_at).toLocaleString("es-GT")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onRestoreVersion(v)}
                        className="rounded-lg border border-piedra p-1.5 text-tinta/70 hover:bg-pergamino"
                        title="Restaurar versión"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVersion(v)}
                        className="rounded-lg border border-piedra p-1.5 text-tinta/50 hover:bg-red-50 hover:text-red-700"
                        title="Eliminar versión"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
