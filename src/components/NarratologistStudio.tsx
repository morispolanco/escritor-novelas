"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Compass,
  Copy,
  History,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  NARRATIVE_VOICES,
  THEORETICAL_FRAMEWORKS,
  type CharacterArc,
  type NarrativeVoice,
  type NarratologistResponse,
  type NarratologistTask,
  type NovelVersionRecord,
  type StoryBible,
  type TheoreticalFrameworkId,
} from "@/types/editorial";

export type StudioTab = "escribir" | "estructura" | "personajes" | "versiones";

interface NarratologistStudioProps {
  activeTab: StudioTab;
  onChangeTab: (tab: StudioTab) => void;
  task: NarratologistTask;
  onChangeTask: (task: NarratologistTask) => void;
  framework: TheoreticalFrameworkId;
  onChangeFramework: (fw: TheoreticalFrameworkId) => void;
  voice: NarrativeVoice;
  onChangeVoice: (voice: NarrativeVoice) => void;
  instruction: string;
  onChangeInstruction: (text: string) => void;
  busy: boolean;
  result: NarratologistResponse | null;
  storyBible: StoryBible;
  versions: NovelVersionRecord[];
  onRunTask: (overrideTask?: NarratologistTask, targetCharacter?: string) => void;
  onInsertProseAppend: (prose: string) => void;
  onReplaceChapterProse: (prose: string) => void;
  onCreateChapterFromProse: (title: string, prose: string) => void;
  onCopyText: (text: string) => void;
  onUpdateStoryBible: (next: StoryBible, label: string) => void;
  onRestoreVersion: (version: NovelVersionRecord) => void;
  onDeleteVersion: (version: NovelVersionRecord) => void;
}

const TASK_OPTIONS: { id: NarratologistTask; label: string }[] = [
  { id: "write_chapter", label: "Escribir capítulo" },
  { id: "write_scene", label: "Escribir escena" },
  { id: "continue_chapter", label: "Continuar" },
  { id: "rewrite_sjuzhet", label: "Pulir sjuzhet" },
  { id: "consult", label: "Consultar" },
];

export function NarratologistStudio({
  activeTab,
  onChangeTab,
  task,
  onChangeTask,
  framework,
  onChangeFramework,
  voice,
  onChangeVoice,
  instruction,
  onChangeInstruction,
  busy,
  result,
  storyBible,
  versions,
  onRunTask,
  onInsertProseAppend,
  onReplaceChapterProse,
  onCreateChapterFromProse,
  onCopyText,
  onUpdateStoryBible,
  onRestoreVersion,
  onDeleteVersion,
}: NarratologistStudioProps) {
  const [editableProse, setEditableProse] = useState("");
  const [editableTitle, setEditableTitle] = useState("");
  const [newDebtText, setNewDebtText] = useState("");
  const [newObjectText, setNewObjectText] = useState("");
  const [newCharName, setNewCharName] = useState("");
  const [newCharRole, setNewCharRole] = useState("Protagonista");

  useEffect(() => {
    setEditableProse(result?.generatedProse ?? "");
    setEditableTitle(result?.generatedTitle ?? "");
  }, [result]);

  function addDebt() {
    if (!newDebtText.trim()) return;
    const next: StoryBible = {
      ...storyBible,
      debts: [
        ...storyBible.debts,
        {
          id: `debt-${Date.now()}`,
          promise: newDebtText.trim(),
          plantedIn: "Borrador actual",
          payoffTarget: "Por cobrar",
          status: "open",
        },
      ],
    };
    onUpdateStoryBible(next, "Deuda narrativa añadida");
    setNewDebtText("");
  }

  function toggleDebtStatus(id: string) {
    const next: StoryBible = {
      ...storyBible,
      debts: storyBible.debts.map((d) =>
        d.id === id
          ? { ...d, status: d.status === "open" ? "paid" : "open" }
          : d
      ),
    };
    onUpdateStoryBible(next, "Estado de deuda narrativa actualizado");
  }

  function removeDebt(id: string) {
    const next: StoryBible = {
      ...storyBible,
      debts: storyBible.debts.filter((d) => d.id !== id),
    };
    onUpdateStoryBible(next, "Deuda narrativa eliminada");
  }

  function addWitnessObject() {
    if (!newObjectText.trim()) return;
    const next: StoryBible = {
      ...storyBible,
      witnessObjects: [...storyBible.witnessObjects, newObjectText.trim()],
    };
    onUpdateStoryBible(next, "Objeto testigo añadido");
    setNewObjectText("");
  }

  function addCharacter() {
    if (!newCharName.trim()) return;
    const char: CharacterArc = {
      id: `char-${Date.now()}`,
      name: newCharName.trim(),
      role: newCharRole.trim() || "Personaje",
      arcType: "Transformative",
      arcTypeLabel: "Transformación",
      framework: "Argumento moral (Truby) y arco de transformación (Vogler)",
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
      { ...storyBible, characters: [...storyBible.characters, char] },
      `Personaje «${char.name}» añadido`
    );
    setNewCharName("");
  }

  function updateCharacter(id: string, patch: Partial<CharacterArc>) {
    onUpdateStoryBible(
      {
        ...storyBible,
        characters: storyBible.characters.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      },
      "Arco de personaje actualizado"
    );
  }

  function removeCharacter(id: string) {
    onUpdateStoryBible(
      {
        ...storyBible,
        characters: storyBible.characters.filter((c) => c.id !== id),
      },
      "Personaje eliminado"
    );
  }

  return (
    <aside className="lg:col-span-5">
      <div className="rounded-2xl border border-piedra bg-hoja shadow-hoja">
        {/* 4 pestañas */}
        <div className="grid grid-cols-4 gap-1 border-b border-piedra bg-pergamino/55 p-2">
          {[
            { id: "escribir" as const, label: "Escribir", icon: Sparkles },
            { id: "estructura" as const, label: "Estructura", icon: Layers },
            { id: "personajes" as const, label: "Personajes", icon: Users },
            { id: "versiones" as const, label: "Versiones", icon: History },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTab(t.id)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-violeta text-white shadow-sm"
                    : "text-tinta/70 hover:bg-hoja hover:text-tinta"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {/* PESTAÑA 1: ESCRIBIR CON NARRATÓLOGO */}
          {activeTab === "escribir" && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-tinta/60">
                  Operación del Narratólogo
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TASK_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeTask(opt.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        task === opt.id
                          ? "border-violeta bg-violeta text-white"
                          : "border-piedra bg-white text-tinta/75 hover:bg-pergamino"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fw-select"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-tinta/60"
                  >
                    Marco teórico prioritario
                  </label>
                  <select
                    id="fw-select"
                    value={framework}
                    onChange={(e) =>
                      onChangeFramework(e.target.value as TheoreticalFrameworkId)
                    }
                    className="w-full rounded-xl border border-piedra bg-white px-2.5 py-2 text-xs text-tinta outline-none focus:border-violeta"
                  >
                    {THEORETICAL_FRAMEWORKS.map((fw) => (
                      <option key={fw.id} value={fw.id}>
                        {fw.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="voice-select"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-tinta/60"
                  >
                    Focalización (Genette)
                  </label>
                  <select
                    id="voice-select"
                    value={voice}
                    onChange={(e) =>
                      onChangeVoice(e.target.value as NarrativeVoice)
                    }
                    className="w-full rounded-xl border border-piedra bg-white px-2.5 py-2 text-xs text-tinta outline-none focus:border-violeta"
                  >
                    {NARRATIVE_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="narratologist-instruction"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-tinta/60">
                  Consigna de escena, giro o consulta narratológica
                </label>
                <textarea
                  id="narratologist-instruction"
                  rows={3}
                  value={instruction}
                  onChange={(e) => onChangeInstruction(e.target.value)}
                  placeholder="Ej.: «Tomás visita al primer deudor del cuaderno; planta una asimetría de información antes de que Clara llegue»…"
                  className="w-full resize-none rounded-xl border border-piedra bg-white p-3 text-xs leading-relaxed text-tinta outline-none focus:border-violeta"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onRunTask()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violeta px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-55"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Narratólogo redactando según el Manual v1.8…</span>
                  </>
                ) : (
                  <>
                    <Compass className="h-4 w-4" />
                    <span>Ejecutar con Narratólogo + Manual v1.8</span>
                  </>
                )}
              </button>

              {result && (
                <div className="space-y-3 rounded-xl border border-piedra bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-piedra pb-2">
                    <span className="text-xs font-semibold text-violeta">
                      {result.frameworkUsed}
                    </span>
                    <span className="rounded-full bg-pergamino px-2 py-0.5 text-[10px] font-medium text-tinta/70">
                      {result.source === "openrouter"
                        ? result.model
                        : "Motor local v1.8"}
                    </span>
                  </div>

                  {result.fallbackReason && (
                    <div className="rounded-lg border border-amber-200 bg-ambar/45 px-3 py-2 text-[11px] text-tinta/85">
                      {result.fallbackReason}
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-tinta/85">
                    {result.diagnosis}
                  </p>

                  {result.structuralNotes.length > 0 && (
                    <ul className="space-y-1 text-[11px] text-tinta/75">
                      {result.structuralNotes.map((note, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="text-violeta">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {result.narrativeDebtsUpdate.length > 0 && (
                    <div className="rounded-lg border border-violeta/20 bg-violeta/5 p-2.5 text-[11px] text-tinta/80">
                      <span className="font-semibold text-violeta">
                        Deudas narrativas (arma de Chéjov):{" "}
                      </span>
                      {result.narrativeDebtsUpdate.join(" · ")}
                    </div>
                  )}

                  {editableProse && (
                    <div className="space-y-2 border-t border-piedra pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-tinta">
                          Prosa generada (editable antes de insertar)
                        </span>
                        <button
                          type="button"
                          onClick={() => onCopyText(editableProse)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-tinta/70 hover:bg-pergamino"
                        >
                          <Copy className="h-3 w-3" />
                          Copiar
                        </button>
                      </div>

                      {editableTitle && (
                        <input
                          type="text"
                          value={editableTitle}
                          onChange={(e) => setEditableTitle(e.target.value)}
                          className="manuscript-serif w-full rounded-lg border border-piedra bg-pergamino/35 px-2.5 py-1.5 text-sm font-semibold text-tinta outline-none focus:border-violeta"
                        />
                      )}

                      <textarea
                        rows={8}
                        value={editableProse}
                        onChange={(e) => setEditableProse(e.target.value)}
                        className="manuscript-serif w-full rounded-xl border border-piedra bg-hoja p-3 text-sm leading-relaxed text-tinta outline-none focus:border-violeta"
                      />

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => onInsertProseAppend(editableProse)}
                          className="rounded-lg bg-violeta px-3 py-1.5 text-xs font-medium text-white transition hover:bg-violetaOscuro"
                        >
                          Insertar al final del capítulo
                        </button>
                        <button
                          type="button"
                          onClick={() => onReplaceChapterProse(editableProse)}
                          className="rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
                        >
                          Reemplazar capítulo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onCreateChapterFromProse(
                              editableTitle || "Nuevo capítulo",
                              editableProse
                            )
                          }
                          className="rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
                        >
                          Crear como capítulo nuevo
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* PESTAÑA 2: ANÁLISIS ESTRUCTURAL + DEUDAS + MAPA DE PÉRDIDA */}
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
                  className="inline-flex items-center gap-1 rounded-lg bg-violeta px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-violetaOscuro disabled:opacity-55"
                >
                  {busy ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Compass className="h-3 w-3" />
                  )}
                  Analizar novela
                </button>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-tinta/70">
                    Idea controladora (McKee) / Premisa (Egri)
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
                        "Idea controladora actualizada"
                      )
                    }
                    className="w-full rounded-xl border border-piedra bg-white p-2.5 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-tinta/70">
                    Modelo estructural
                  </label>
                  <input
                    type="text"
                    value={storyBible.structural.structureModel}
                    onChange={(e) =>
                      onUpdateStoryBible(
                        {
                          ...storyBible,
                          structural: {
                            ...storyBible.structural,
                            structureModel: e.target.value,
                          },
                        },
                        "Modelo estructural actualizado"
                      )
                    }
                    className="w-full rounded-xl border border-piedra bg-white px-3 py-1.5 text-xs text-tinta outline-none focus:border-violeta"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {[
                    { key: "actSetup" as const, label: "Acto I · Planteamiento" },
                    {
                      key: "actConfrontation" as const,
                      label: "Acto II · Confrontación",
                    },
                    { key: "actResolution" as const, label: "Acto III · Resolución" },
                    { key: "tensionCurve" as const, label: "Curva de tensión" },
                    {
                      key: "informationAsymmetry" as const,
                      label: "Asimetría de información (Genette)",
                    },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="mb-0.5 block text-[11px] font-semibold text-tinta/70">
                        {field.label}
                      </label>
                      <textarea
                        rows={2}
                        value={storyBible.structural[field.key]}
                        onChange={(e) =>
                          onUpdateStoryBible(
                            {
                              ...storyBible,
                              structural: {
                                ...storyBible.structural,
                                [field.key]: e.target.value,
                              },
                            },
                            `${field.label} actualizado`
                          )
                        }
                        className="w-full rounded-lg border border-piedra bg-white p-2 text-xs text-tinta outline-none focus:border-violeta"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Deudas narrativas (arma de Chéjov) */}
              <div className="rounded-xl border border-piedra bg-white p-3.5">
                <h4 className="text-xs font-semibold text-tinta">
                  Deudas narrativas (armas de Chéjov)
                </h4>
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newDebtText}
                    onChange={(e) => setNewDebtText(e.target.value)}
                    placeholder="Nueva promesa o enigma plantado…"
                    className="flex-1 rounded-lg border border-piedra bg-pergamino/35 px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
                  />
                  <button
                    type="button"
                    onClick={addDebt}
                    className="rounded-lg bg-violeta px-2.5 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {storyBible.debts.map((debt) => (
                    <div
                      key={debt.id}
                      className={`flex items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                        debt.status === "paid"
                          ? "border-emerald-200 bg-salvia/55 text-tinta/70 line-through"
                          : "border-piedra bg-pergamino/30 text-tinta"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDebtStatus(debt.id)}
                        className="flex flex-1 items-start gap-1.5 text-left"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            debt.status === "paid"
                              ? "text-emerald-700"
                              : "text-tinta/35"
                          }`}
                        />
                        <span>{debt.promise}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDebt(debt.id)}
                        className="text-tinta/35 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Objetos testigo (Cap. 13.7) */}
              <div className="rounded-xl border border-piedra bg-white p-3.5">
                <h4 className="text-xs font-semibold text-tinta">
                  Objetos testigo (Manual v1.8, Cap. 13.7)
                </h4>
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newObjectText}
                    onChange={(e) => setNewObjectText(e.target.value)}
                    placeholder="Ej.: La estampa envuelta en bolsa plástica…"
                    className="flex-1 rounded-lg border border-piedra bg-pergamino/35 px-2.5 py-1.5 text-xs outline-none focus:border-violeta"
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
                      className="inline-flex items-center gap-1 rounded-full border border-piedra bg-pergamino/70 px-2.5 py-0.5 text-[11px] text-tinta"
                    >
                      {obj}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA 3: ARCOS DE PERSONAJES */}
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
                  className="inline-flex items-center gap-1 rounded-lg bg-violeta px-2.5 py-1.5 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {storyBible.characters.length === 0 ? (
                <p className="text-center text-xs text-tinta/60">
                  Añade tus personajes principales para mapear Deseo, Necesidad,
                  Mentira creída y los 5 hitos del arco.
                </p>
              ) : (
                <div className="space-y-3">
                  {storyBible.characters.map((ch) => (
                    <div
                      key={ch.id}
                      className="space-y-2 rounded-xl border border-piedra bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-tinta">
                            {ch.name}
                          </span>
                          <span className="ml-2 rounded-full bg-violeta/10 px-2 py-0.5 text-[10px] font-medium text-violeta">
                            {ch.role} · {ch.arcTypeLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              onChangeTab("escribir");
                              onRunTask("evaluate_character", ch.name);
                            }}
                            className="rounded-lg border border-piedra px-2 py-1 text-[11px] font-medium text-violeta hover:bg-violeta/8"
                          >
                            Evaluar arco
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCharacter(ch.id)}
                            className="rounded p-1 text-tinta/35 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 text-xs">
                        {[
                          { k: "want" as const, l: "Deseo externo (Want)" },
                          { k: "need" as const, l: "Necesidad interna (Need)" },
                          { k: "ghostWound" as const, l: "Herida / Fantasma" },
                          { k: "lieBelieved" as const, l: "Mentira creída" },
                          { k: "transformation" as const, l: "Transformación" },
                        ].map((f) => (
                          <div key={f.k}>
                            <label className="block text-[10px] font-semibold text-tinta/60">
                              {f.l}
                            </label>
                            <input
                              type="text"
                              value={ch[f.k]}
                              onChange={(e) =>
                                updateCharacter(ch.id, { [f.k]: e.target.value })
                              }
                              className="w-full rounded-lg border border-piedra/80 bg-pergamino/30 px-2.5 py-1 text-xs text-tinta outline-none focus:border-violeta"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PESTAÑA 4: VERSIONES */}
          {activeTab === "versiones" && (
            <div className="space-y-2.5">
              {versions.length === 0 ? (
                <p className="text-center text-xs text-tinta/60">
                  Aún no hay versiones guardadas para esta novela.
                </p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-piedra bg-white p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-tinta">
                        {v.note || v.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-tinta/55">
                        {v.word_count} palabras ·{" "}
                        {Array.isArray(v.chapters_json)
                          ? v.chapters_json.length
                          : 0}{" "}
                        capítulo(s) ·{" "}
                        {new Date(v.created_at).toLocaleString("es-GT")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onRestoreVersion(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-piedra px-2 py-1 text-[11px] font-medium text-tinta hover:bg-pergamino"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restaurar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVersion(v)}
                        className="rounded-lg p-1.5 text-tinta/40 hover:bg-red-50 hover:text-red-700"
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
