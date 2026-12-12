"use client";

import {
  AlertCircle,
  BookOpen,
  MapPin,
  Plus,
  Redo2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-react";
import type { ChapterItem, StyleAuditFinding } from "@/types/editorial";

interface ChapterEditorColumnProps {
  title: string;
  premise: string;
  settingGuatemala: boolean;
  chapters: ChapterItem[];
  activeChapter: ChapterItem | null;
  totalWordCount: number;
  undoCount: number;
  redoCount: number;
  lastUndoLabel?: string;
  lastRedoLabel?: string;
  chapterAudit: StyleAuditFinding[];
  busyWriting: boolean;
  onChangeTitle: (next: string) => void;
  onChangePremise: (next: string) => void;
  onToggleGuatemala: (next: boolean) => void;
  onSelectChapter: (id: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (id: string) => void;
  onUpdateChapter: (
    id: string,
    patch: Partial<Pick<ChapterItem, "title" | "summary" | "content">>
  ) => void;
  onUndo: () => void;
  onRedo: () => void;
  onQuickWriteScene: () => void;
  onQuickContinue: () => void;
  onQuickRewriteSjuzhet: () => void;
}

function countTextWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function ChapterEditorColumn({
  title,
  premise,
  settingGuatemala,
  chapters,
  activeChapter,
  totalWordCount,
  undoCount,
  redoCount,
  lastUndoLabel,
  lastRedoLabel,
  chapterAudit,
  busyWriting,
  onChangeTitle,
  onChangePremise,
  onToggleGuatemala,
  onSelectChapter,
  onAddChapter,
  onDeleteChapter,
  onUpdateChapter,
  onUndo,
  onRedo,
  onQuickWriteScene,
  onQuickContinue,
  onQuickRewriteSjuzhet,
}: ChapterEditorColumnProps) {
  const chapterWords = activeChapter ? countTextWords(activeChapter.content) : 0;

  return (
    <section className="lg:col-span-7">
      <div className="rounded-2xl border border-piedra bg-hoja shadow-hoja">
        {/* Cabecera de novela */}
        <div className="border-b border-piedra px-5 py-4 sm:px-7">
          <input
            type="text"
            value={title}
            onChange={(e) => onChangeTitle(e.target.value)}
            aria-label="Título de la novela"
            placeholder="Título de la novela…"
            className="manuscript-serif w-full bg-transparent text-xl font-semibold tracking-tight text-tinta outline-none placeholder:text-tinta/35 sm:text-2xl"
          />

          <input
            type="text"
            value={premise}
            onChange={(e) => onChangePremise(e.target.value)}
            aria-label="Premisa de la novela"
            placeholder="Premisa central (conflicto, pérdida y pregunta dramática)…"
            className="mt-1.5 w-full bg-transparent text-xs text-tinta/70 outline-none placeholder:text-tinta/40"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-tinta/65">
              <span className="rounded-full border border-piedra bg-pergamino/70 px-2.5 py-0.5 font-medium text-tinta">
                {totalWordCount} palabras totales
              </span>
              <span className="rounded-full border border-piedra bg-pergamino/70 px-2.5 py-0.5">
                {chapters.length} capítulo(s)
              </span>
              <button
                type="button"
                onClick={() => onToggleGuatemala(!settingGuatemala)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${
                  settingGuatemala
                    ? "border-emerald-300 bg-salvia/75 text-emerald-900"
                    : "border-piedra bg-white text-tinta/65 hover:text-tinta"
                }`}
                title="Activa las reglas G-1 a G-10 del Manual v1.8 (léxico guatemalteco en redonda y voseo con tildes)"
              >
                <MapPin className="h-3 w-3" />
                {settingGuatemala ? "Guatemala (G-1–G-10)" : "Español general"}
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg border border-piedra bg-white">
              <button
                type="button"
                onClick={onUndo}
                disabled={undoCount === 0}
                className="inline-flex items-center gap-1 rounded-l-lg px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino disabled:cursor-not-allowed disabled:opacity-45"
                title={
                  lastUndoLabel
                    ? `Deshacer: ${lastUndoLabel} (Ctrl+Z)`
                    : "Deshacer último cambio (Ctrl+Z)"
                }
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Deshacer</span>
                {undoCount > 0 && (
                  <span className="text-[10px] text-tinta/55">({undoCount})</span>
                )}
              </button>
              <span className="h-4 w-px bg-piedra" aria-hidden="true" />
              <button
                type="button"
                onClick={onRedo}
                disabled={redoCount === 0}
                className="inline-flex items-center gap-1 rounded-r-lg px-2 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino disabled:cursor-not-allowed disabled:opacity-45"
                title={
                  lastRedoLabel
                    ? `Rehacer: ${lastRedoLabel} (Ctrl+Y)`
                    : "Rehacer cambio (Ctrl+Y)"
                }
              >
                <Redo2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Rehacer</span>
                {redoCount > 0 && (
                  <span className="text-[10px] text-tinta/55">({redoCount})</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Barra de capítulos */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-piedra bg-pergamino/45 px-4 py-2.5 sm:px-6">
          {chapters.map((ch) => {
            const active = ch.id === activeChapter?.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-violeta bg-violeta text-white shadow-sm"
                    : "border-piedra bg-white text-tinta/75 hover:bg-hoja hover:text-tinta"
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span className="max-w-[160px] truncate">
                  Cap. {ch.number}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onAddChapter}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-violeta/45 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-violeta transition hover:bg-violeta/8"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo capítulo</span>
          </button>
        </div>

        {/* Editor del capítulo activo */}
        {activeChapter ? (
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={activeChapter.title}
                onChange={(e) =>
                  onUpdateChapter(activeChapter.id, { title: e.target.value })
                }
                aria-label="Título del capítulo"
                placeholder="Capítulo 1. Título en formato de oración"
                className="manuscript-serif min-w-[220px] flex-1 bg-transparent text-lg font-semibold text-tinta outline-none placeholder:text-tinta/35"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-tinta/55">
                  {chapterWords} palabras en este capítulo
                </span>
                {chapters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteChapter(activeChapter.id)}
                    className="rounded-lg p-1.5 text-tinta/40 transition hover:bg-red-50 hover:text-red-700"
                    title="Eliminar este capítulo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              value={activeChapter.summary}
              onChange={(e) =>
                onUpdateChapter(activeChapter.id, { summary: e.target.value })
              }
              aria-label="Resumen estructural del capítulo"
              placeholder="Objetivo narratológico del capítulo (qué cambia en la carga de valor, qué promesa se planta o se cobra)…"
              className="mt-2 w-full rounded-lg border border-piedra/80 bg-pergamino/40 px-3 py-1.5 text-xs text-tinta/80 outline-none focus:border-violeta"
            />

            {/* Acciones rápidas del Narratólogo */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={busyWriting}
                onClick={onQuickWriteScene}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violeta px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-55"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Escribir siguiente escena
              </button>
              <button
                type="button"
                disabled={busyWriting}
                onClick={onQuickContinue}
                className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-3 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino disabled:opacity-55"
              >
                Continuar capítulo
              </button>
              <button
                type="button"
                disabled={busyWriting || !activeChapter.content.trim()}
                onClick={onQuickRewriteSjuzhet}
                className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-3 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino disabled:opacity-55"
              >
                Pulir sjuzhet (v1.8)
              </button>
            </div>

            <textarea
              value={activeChapter.content}
              onChange={(e) =>
                onUpdateChapter(activeChapter.id, { content: e.target.value })
              }
              rows={18}
              placeholder="Empieza a escribir tu escena aquí o pulsa «Escribir siguiente escena» para que el Narratólogo redacte siguiendo el Manual de estilo v1.8…"
              className="manuscript-serif mt-4 w-full resize-y rounded-xl border border-piedra bg-white p-5 text-[16.5px] leading-[1.8] text-tinta outline-none transition focus:border-violeta focus:ring-2 focus:ring-violeta/12"
            />

            {/* Auditoría en vivo del Manual v1.8 */}
            <div className="mt-4 rounded-xl border border-piedra bg-pergamino/45 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-tinta">
                  {chapterAudit.length === 0 ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-700" />
                  )}
                  <span>
                    Auditoría en vivo · Manual v1.8 ({chapterAudit.length}{" "}
                    aviso{chapterAudit.length === 1 ? "" : "s"})
                  </span>
                </div>
                <span className="text-[11px] text-tinta/55">
                  Reglas E-13 a E-17, Cap. 3–8 y Cap. 18
                </span>
              </div>

              {chapterAudit.length === 0 ? (
                <p className="mt-1.5 text-xs text-tinta/70">
                  El capítulo no muestra infracciones automáticas del Manual
                  v1.8 (sin adjetivos emocionales, lágrimas pedidas, tildes
                  obsoletas ni vicios del capítulo 18).
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {chapterAudit.slice(0, 5).map((item, i) => (
                    <li
                      key={`${item.excerpt}-${i}`}
                      className="rounded-lg border border-amber-200/80 bg-ambar/35 px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-tinta">
                          {item.category}
                        </span>
                        <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-violeta">
                          {item.section}
                        </span>
                        <span className="italic text-tinta/75">
                          «{item.excerpt}»
                        </span>
                      </div>
                      <p className="mt-0.5 text-tinta/75">{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-tinta/60">
            Crea tu primer capítulo para comenzar.
          </div>
        )}
      </div>
    </section>
  );
}
