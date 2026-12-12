"use client";

import { useRef, useState } from "react";
import {
  BookOpen,
  FileJson,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { NovelSummary } from "@/types/editorial";

interface NovelsModalProps {
  open: boolean;
  novels: NovelSummary[];
  currentNovelId: string | null;
  onSelectNovel: (id: string) => void;
  onCreateNovel: (title: string, premise: string, useSample: boolean) => void;
  onDeleteNovel: (novel: NovelSummary) => void;
  onImportBackup: (file: File) => void;
  onOpenImportFullNovel: () => void;
  onClose: () => void;
}

export function NovelsModal({
  open,
  novels,
  currentNovelId,
  onSelectNovel,
  onCreateNovel,
  onDeleteNovel,
  onImportBackup,
  onOpenImportFullNovel,
  onClose,
}: NovelsModalProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newPremise, setNewPremise] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="novels-modal-title"
    >
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-piedra bg-hoja shadow-flotante">
        <div className="flex items-center justify-between border-b border-piedra px-6 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-violeta" />
            <h2
              id="novels-modal-title"
              className="text-base font-semibold text-tinta"
            >
              Mis novelas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-tinta/50 hover:bg-pergamino hover:text-tinta"
            aria-label="Cerrar biblioteca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-piedra bg-pergamino/45 px-6 py-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Título de nueva novela…"
              className="rounded-xl border border-piedra bg-white px-3 py-2 text-sm text-tinta outline-none focus:border-violeta sm:col-span-5"
            />
            <input
              type="text"
              value={newPremise}
              onChange={(e) => setNewPremise(e.target.value)}
              placeholder="Premisa breve o conflicto central…"
              className="rounded-xl border border-piedra bg-white px-3 py-2 text-sm text-tinta outline-none focus:border-violeta sm:col-span-7"
            />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onCreateNovel(
                  newTitle.trim() || "Nueva novela",
                  newPremise.trim(),
                  false
                );
                setNewTitle("");
                setNewPremise("");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violeta px-3.5 py-2 text-xs font-medium text-white transition hover:bg-violetaOscuro"
            >
              <Plus className="h-3.5 w-3.5" />
              Crear novela en blanco
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImportFullNovel();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violeta/40 bg-violeta/8 px-3 py-2 text-xs font-medium text-violeta transition hover:bg-violeta/15"
            >
              <Upload className="h-3.5 w-3.5" />
              Cargar novela por capítulos (.txt / .md)
            </button>
            <button
              type="button"
              onClick={() => onCreateNovel("La casa de la calzada", "", true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-piedra bg-white px-3 py-2 text-xs font-medium text-tinta transition hover:bg-pergamino"
            >
              Proyecto de ejemplo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-piedra bg-white px-3 py-2 text-xs font-medium text-tinta transition hover:bg-pergamino"
            >
              <FileJson className="h-3.5 w-3.5 text-violeta" />
              Respaldo .json
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-6">
          {novels.length === 0 ? (
            <p className="text-center text-sm text-tinta/60">
              Aún no tienes novelas guardadas.
            </p>
          ) : (
            novels.map((novel) => {
              const active = novel.id === currentNovelId;
              return (
                <div
                  key={novel.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition ${
                    active
                      ? "border-violeta bg-violeta/6"
                      : "border-piedra bg-white hover:border-violeta/40"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectNovel(novel.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-tinta">
                        {novel.title}
                      </span>
                      {active && (
                        <span className="rounded-full bg-violeta px-2 py-0.5 text-[10px] font-medium text-white">
                          Abierta
                        </span>
                      )}
                    </div>
                    {novel.premise && (
                      <p className="mt-1 line-clamp-1 text-xs text-tinta/65">
                        {novel.premise}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-tinta/55">
                      {novel.word_count} palabras · {novel.chapter_count}{" "}
                      capítulo(s) · Actualizada{" "}
                      {new Date(novel.updated_at).toLocaleDateString("es-GT")}
                    </p>
                  </button>

                  {novels.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteNovel(novel)}
                      className="rounded-lg p-2 text-tinta/45 transition hover:bg-red-50 hover:text-red-700"
                      title="Eliminar novela"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
