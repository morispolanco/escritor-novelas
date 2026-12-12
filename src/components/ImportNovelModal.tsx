"use client";

import { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Layers,
  Upload,
  X,
} from "lucide-react";
import {
  parseNovelIntoChapters,
  type ChapterSplitMode,
} from "@/lib/chapter-parser";
import type { ChapterItem } from "@/types/editorial";

interface ImportNovelModalProps {
  open: boolean;
  currentNovelTitle: string;
  onImportAsNewNovel: (title: string, chapters: ChapterItem[]) => void;
  onReplaceCurrentChapters: (title: string, chapters: ChapterItem[]) => void;
  onClose: () => void;
}

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

export function ImportNovelModal({
  open,
  currentNovelTitle,
  onImportAsNewNovel,
  onReplaceCurrentChapters,
  onClose,
}: ImportNovelModalProps) {
  const [rawText, setRawText] = useState("");
  const [novelTitle, setNovelTitle] = useState("");
  const [splitMode, setSplitMode] = useState<ChapterSplitMode>("auto");
  const [targetMode, setTargetMode] = useState<"new" | "replace">("new");
  const [loadedFilename, setLoadedFilename] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const parsed = useMemo(() => {
    const fallback =
      novelTitle.trim() ||
      (loadedFilename
        ? loadedFilename.replace(/\.(txt|md|markdown)$/i, "")
        : "Novela cargada");
    return parseNovelIntoChapters(rawText, fallback, splitMode);
  }, [rawText, novelTitle, loadedFilename, splitMode]);

  if (!open) return null;

  const effectiveTitle = novelTitle.trim() || parsed.detectedTitle;

  const handleFileChange = async (file: File) => {
    const content = await file.text();
    setLoadedFilename(file.name);
    setRawText(content);
    const cleanName = file.name.replace(/\.(txt|md|markdown)$/i, "").trim();
    if (!novelTitle.trim() && cleanName) {
      setNovelTitle(cleanName);
    }
  };

  const handleConfirm = () => {
    if (parsed.chapters.length === 0) return;
    if (targetMode === "new") {
      onImportAsNewNovel(effectiveTitle, parsed.chapters);
    } else {
      onReplaceCurrentChapters(effectiveTitle, parsed.chapters);
    }
    setRawText("");
    setNovelTitle("");
    setLoadedFilename(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-novel-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-piedra bg-hoja shadow-flotante">
        <div className="flex items-center justify-between border-b border-piedra px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violeta/12 text-violeta">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="import-novel-title"
                className="text-base font-semibold text-tinta"
              >
                Cargar novela completa dividida en capítulos
              </h2>
              <p className="text-xs text-tinta/60">
                Sube un archivo .txt o .md (o pega el texto) para separar cada
                capítulo automáticamente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-tinta/50 hover:bg-pergamino hover:text-tinta"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Columna izquierda: carga y opciones */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.markdown,text/plain,text/markdown"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileChange(f);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violeta px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-violetaOscuro"
              >
                <FileText className="h-3.5 w-3.5" />
                Seleccionar archivo (.txt o .md)
              </button>

              {loadedFilename && (
                <span className="truncate rounded-full border border-emerald-300 bg-salvia/70 px-2.5 py-1 text-[11px] font-medium text-emerald-900">
                  {loadedFilename}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium text-tinta/70">
                  Título de la novela
                </label>
                <input
                  type="text"
                  value={novelTitle}
                  onChange={(e) => setNovelTitle(e.target.value)}
                  placeholder={parsed.detectedTitle || "Título de la novela"}
                  className="mt-1 w-full rounded-xl border border-piedra bg-white px-3 py-2 text-xs text-tinta outline-none focus:border-violeta"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-tinta/70">
                  Criterio de separación
                </label>
                <select
                  value={splitMode}
                  onChange={(e) =>
                    setSplitMode(e.target.value as ChapterSplitMode)
                  }
                  className="mt-1 w-full rounded-xl border border-piedra bg-white px-3 py-2 text-xs text-tinta outline-none focus:border-violeta"
                >
                  <option value="auto">
                    Automático (Capítulo, Prólogo, #, I.)
                  </option>
                  <option value="markdown">
                    Solo encabezados Markdown (# / ##)
                  </option>
                  <option value="dividers">
                    Separadores de bloque (*** o ---)
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-tinta/70">
                Manuscrito completo (pega aquí o carga un archivo)
              </label>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={13}
                placeholder={
                  "Ejemplo:\n\nCapítulo 1. La casa vacía\nTexto del primer capítulo…\n\nCapítulo 2. El regreso\nTexto del segundo capítulo…"
                }
                className="manuscript-serif mt-1 w-full resize-y rounded-xl border border-piedra bg-white p-3.5 text-sm leading-relaxed text-tinta outline-none focus:border-violeta"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-piedra bg-pergamino/45 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-tinta">Destino:</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-tinta/85">
                <input
                  type="radio"
                  name="import-target"
                  checked={targetMode === "new"}
                  onChange={() => setTargetMode("new")}
                  className="accent-violeta"
                />
                Crear novela nueva
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-tinta/85">
                <input
                  type="radio"
                  name="import-target"
                  checked={targetMode === "replace"}
                  onChange={() => setTargetMode("replace")}
                  className="accent-violeta"
                />
                Reemplazar capítulos de «{currentNovelTitle || "actual"}»
              </label>
            </div>
          </div>

          {/* Columna derecha: vista previa de capítulos detectados */}
          <div className="flex flex-col rounded-xl border border-piedra bg-pergamino/35 p-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-piedra pb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-tinta">
                <Layers className="h-4 w-4 text-violeta" />
                <span>
                  Capítulos detectados ({parsed.chapters.length})
                </span>
              </div>
              <span className="text-[11px] text-tinta/60">
                {parsed.totalWords.toLocaleString("es-GT")} palabras
              </span>
            </div>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {parsed.chapters.length === 0 ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center text-xs text-tinta/55">
                  <BookOpen className="mb-2 h-6 w-6 text-tinta/30" />
                  <p>
                    Carga un archivo o pega tu novela para ver aquí cada
                    capítulo por separado.
                  </p>
                </div>
              ) : (
                parsed.chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-lg border border-piedra bg-white p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-tinta">
                        {ch.number}. {ch.title}
                      </span>
                      <span className="shrink-0 rounded-full bg-pergamino px-2 py-0.5 text-[10px] text-tinta/70">
                        {countWords(ch.content)} pal.
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-tinta/65">
                      {ch.content.trim() || "(Capítulo sin texto)"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-piedra bg-pergamino/40 px-6 py-3.5">
          <p className="text-xs text-tinta/65">
            Cada capítulo se abrirá de forma independiente y podrás integrarlos
            en cualquier momento.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-piedra bg-white px-4 py-2 text-xs font-medium text-tinta hover:bg-pergamino"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={parsed.chapters.length === 0}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violeta px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-violetaOscuro disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Cargar {parsed.chapters.length} capítulo
              {parsed.chapters.length === 1 ? "" : "s"} por separado
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
