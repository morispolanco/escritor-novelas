import type { ChapterItem } from "@/types/editorial";

export function countWords(paragraphs: string[]): number {
  let total = 0;
  for (const p of paragraphs) {
    const trimmed = p.trim();
    if (!trimmed) continue;
    total += trimmed.split(/\s+/).filter(Boolean).length;
  }
  return total;
}

export function countChaptersWords(chapters: ChapterItem[]): number {
  return chapters.reduce((acc, ch) => {
    const trimmed = (ch.content ?? "").trim();
    if (!trimmed) return acc;
    return acc + trimmed.split(/\s+/).filter(Boolean).length;
  }, 0);
}

export function splitTextIntoParagraphs(rawText: string): string[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n\s*\n+/)
    .map((b) => b.replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim())
    .filter(Boolean);

  if (blocks.length > 0) return blocks;

  return normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function formatRelativeDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function sanitizeFilename(title: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s-_]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
  return base || "novela";
}
