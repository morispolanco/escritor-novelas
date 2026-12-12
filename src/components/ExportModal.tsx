"use client";

import {
  Download,
  FileCode2,
  FileJson,
  FileText,
  FileType,
  X,
} from "lucide-react";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  onExportTxt: () => void;
  onExportMd: () => void;
  onExportJson: () => void;
  onExportPdf: () => void;
}

export function ExportModal({
  open,
  onClose,
  onExportTxt,
  onExportMd,
  onExportJson,
  onExportPdf,
}: ExportModalProps) {
  if (!open) return null;

  const options = [
    {
      title: "Texto plano (.txt)",
      desc: "Novela completa en UTF-8 con encabezados de capítulo y separación de párrafos.",
      icon: FileText,
      action: onExportTxt,
    },
    {
      title: "Markdown (.md)",
      desc: "Título, premisa y capítulos en formato de oración listos para edición o KDP.",
      icon: FileCode2,
      action: onExportMd,
    },
    {
      title: "Respaldo completo (.json)",
      desc: "Incluye capítulos, biblia narratológica (estructura, arcos, deudas), historial y pruebas de cierre.",
      icon: FileJson,
      action: onExportJson,
    },
    {
      title: "PDF vectorial (.pdf)",
      desc: "Tamaño Carta (612 × 792 pt), tipografía Times, márgenes de 72 pt y numeración de páginas.",
      icon: FileType,
      action: onExportPdf,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-piedra bg-hoja p-6 shadow-flotante">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4 text-violeta" />
            <h2
              id="export-modal-title"
              className="text-base font-semibold text-tinta"
            >
              Exportar novela
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-tinta-suave hover:bg-piedra/50 hover:text-tinta"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-tinta-suave">
          Descarga tu novela completa o un respaldo importable con toda la
          arquitectura narratológica.
        </p>

        <div className="mt-4 space-y-2.5">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.title}
                type="button"
                onClick={() => {
                  opt.action();
                  onClose();
                }}
                className="flex w-full items-start gap-3 rounded-xl border border-piedra bg-papel/50 p-3.5 text-left transition hover:border-violeta/45 hover:bg-violeta/5"
              >
                <div className="mt-0.5 rounded-lg bg-hoja p-2 text-violeta shadow-sm">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-tinta">{opt.title}</p>
                  <p className="mt-0.5 text-xs text-tinta-suave">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
