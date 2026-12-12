"use client";

import {
  BookMarked,
  Check,
  Compass,
  Download,
  FolderOpen,
  History,
  Loader2,
  LogOut,
  Sparkles,
} from "lucide-react";
import { AI_MODELS, type UserProfile } from "@/types/editorial";

interface TopBarProps {
  user: UserProfile;
  saveStatus: "saved" | "saving" | "dirty" | "error";
  selectedModel: string;
  openrouterConfigured: boolean;
  onChangeModel: (modelId: string) => void;
  onOpenNovels: () => void;
  onOpenManual: () => void;
  onOpenSaveVersion: () => void;
  onOpenExport: () => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  saveStatus,
  selectedModel,
  openrouterConfigured,
  onChangeModel,
  onOpenNovels,
  onOpenManual,
  onOpenSaveVersion,
  onOpenExport,
  onLogout,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-piedra bg-hoja/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violeta text-white shadow-sm">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-tinta sm:text-base">
            Escritor de novelas
          </span>
          <span className="hidden items-center rounded-full border border-violeta/25 bg-violeta/8 px-2 py-0.5 text-[11px] font-medium text-violeta md:inline-flex">
            Narratólogo · Manual v1.8
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full border border-piedra bg-pergamino/70 px-2 py-0.5 text-[11px] text-tinta/75"
            title="Estado de sincronización con PostgreSQL"
          >
            {saveStatus === "saving" ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin text-violeta" />
                <span>Guardando…</span>
              </>
            ) : saveStatus === "error" ? (
              <span className="text-red-700">Error al guardar</span>
            ) : saveStatus === "dirty" ? (
              <span>Sin guardar…</span>
            ) : (
              <>
                <Check className="h-3 w-3 text-emerald-700" />
                <span>Guardado</span>
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenNovels}
            className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
          >
            <FolderOpen className="h-3.5 w-3.5 text-violeta" />
            <span>Mis novelas</span>
          </button>

          <button
            type="button"
            onClick={onOpenManual}
            className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
          >
            <BookMarked className="h-3.5 w-3.5 text-violeta" />
            <span>Manual v1.8</span>
          </button>

          <button
            type="button"
            onClick={onOpenSaveVersion}
            className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
          >
            <History className="h-3.5 w-3.5 text-tinta/70" />
            <span className="hidden md:inline">Guardar versión</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-piedra bg-white px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
          >
            <Download className="h-3.5 w-3.5 text-tinta/70" />
            <span className="hidden md:inline">Exportar</span>
          </button>

          <div
            className="inline-flex items-center gap-1 rounded-lg border border-piedra bg-white px-2 py-1"
            title={
              openrouterConfigured
                ? "Modelo IA en OpenRouter (con respaldo local automático)"
                : "Sin clave OpenRouter en servidor: opera con motor local de Narratólogo + Manual v1.8"
            }
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-violeta" />
            <select
              aria-label="Seleccionar modelo de inteligencia artificial"
              value={selectedModel}
              onChange={(e) => onChangeModel(e.target.value)}
              className="max-w-[140px] bg-transparent text-xs font-medium text-tinta outline-none"
            >
              {AI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 pl-1">
            <span className="hidden max-w-[120px] truncate text-xs font-medium text-tinta/75 xl:inline">
              {user.name}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-piedra bg-pergamino/60 px-2.5 py-1.5 text-xs font-medium text-tinta transition hover:bg-pergamino"
              title="Cerrar sesión"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
