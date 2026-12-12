import { jsPDF } from "jspdf";
import { sanitizeFilename, splitTextIntoParagraphs } from "@/lib/text-utils";
import type { ChapterItem } from "@/types/editorial";

/**
 * Genera un PDF vectorial en el cliente con jsPDF:
 * - Tamaño Carta: 612 × 792 pt
 * - Tipografía: Times
 * - Márgenes: 72 pt en los cuatro lados
 * - Numeración de páginas centrada en el pie
 * Nunca utiliza html2canvas.
 */
export function exportNovelToVectorPdf(
  title: string,
  premise: string,
  chapters: ChapterItem[],
  authorName?: string
): void {
  const PAGE_WIDTH = 612;
  const PAGE_HEIGHT = 792;
  const MARGIN = 72;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2; // 468 pt
  const BOTTOM_LIMIT = PAGE_HEIGHT - MARGIN - 18;
  const LINE_HEIGHT = 18;
  const PARAGRAPH_GAP = 10;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: [PAGE_WIDTH, PAGE_HEIGHT],
    compress: true,
  });

  let y = MARGIN + 8;

  const ensureSpace = (needed: number) => {
    if (y + needed > BOTTOM_LIMIT) {
      doc.addPage([PAGE_WIDTH, PAGE_HEIGHT], "portrait");
      y = MARGIN + 6;
    }
  };

  // Encabezado de la novela
  doc.setFont("times", "bold");
  doc.setFontSize(18);
  const titleLines: string[] = doc.splitTextToSize(
    title.trim() || "Novela sin título",
    CONTENT_WIDTH
  );
  for (const line of titleLines) {
    doc.text(line, MARGIN, y);
    y += 23;
  }

  doc.setFont("times", "italic");
  doc.setFontSize(10.5);
  const metaParts = [
    authorName ? `Autor: ${authorName}` : null,
    "Escritor de novelas · Narratólogo + Manual de estilo de Moris Polanco (v1.9)",
  ].filter(Boolean);
  doc.text(metaParts.join(" — "), MARGIN, y);
  y += 14;

  if (premise.trim()) {
    doc.setFont("times", "italic");
    doc.setFontSize(10.5);
    const premiseLines: string[] = doc.splitTextToSize(
      premise.trim(),
      CONTENT_WIDTH
    );
    for (const line of premiseLines) {
      ensureSpace(15);
      doc.text(line, MARGIN, y);
      y += 15;
    }
    y += 4;
  }

  doc.setDrawColor(180, 173, 162);
  doc.setLineWidth(0.6);
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
  y += 24;

  // Capítulos en Times 12 pt
  for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
    const ch = chapters[cIdx];
    if (cIdx > 0) {
      y += 10;
    }
    ensureSpace(34);
    doc.setFont("times", "bold");
    doc.setFontSize(13.5);
    const chTitleLines: string[] = doc.splitTextToSize(
      ch.title.trim() || `Capítulo ${ch.number}`,
      CONTENT_WIDTH
    );
    for (const line of chTitleLines) {
      ensureSpace(20);
      doc.text(line, MARGIN, y);
      y += 19;
    }
    y += 6;

    doc.setFont("times", "normal");
    doc.setFontSize(12);
    const paragraphs = splitTextIntoParagraphs(ch.content);
    if (paragraphs.length === 0) {
      ensureSpace(LINE_HEIGHT);
      doc.setFont("times", "italic");
      doc.text("[Capítulo en borrador sin texto todavía.]", MARGIN, y);
      y += LINE_HEIGHT + PARAGRAPH_GAP;
      continue;
    }

    for (const para of paragraphs) {
      const lines: string[] = doc.splitTextToSize(para, CONTENT_WIDTH);
      for (const line of lines) {
        ensureSpace(LINE_HEIGHT);
        doc.setFont("times", "normal");
        doc.setFontSize(12);
        doc.text(line, MARGIN, y);
        y += LINE_HEIGHT;
      }
      y += PARAGRAPH_GAP;
    }
  }

  // Numeración de páginas
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(
      `Página ${page} de ${totalPages}`,
      PAGE_WIDTH / 2,
      PAGE_HEIGHT - MARGIN / 2,
      { align: "center" }
    );
  }

  const filename = `${sanitizeFilename(title)}.pdf`;
  doc.save(filename);
}
