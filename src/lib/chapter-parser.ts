import type { ChapterItem } from "@/types/editorial";

export type ChapterSplitMode = "auto" | "markdown" | "dividers";

export interface ParsedNovelResult {
  detectedTitle: string;
  chapters: ChapterItem[];
  totalWords: number;
}

function makeChapterId(index: number): string {
  return `cap_${Date.now().toString(36)}_${index}_${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function countWordsInText(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

const SPANISH_CHAPTER_HEADING_RE =
  /^(?:#{1,3}\s+)?(?:CAP[IÍ]TULO|Cap[ií]tulo|CAP\.|Cap\.|PARTE|Parte|LIBRO|Libro)\s+(?:[0-9]{1,3}|[IVXLCDM]{1,8}|[A-ZÁÉÍÓÚÑa-záéíóúñ]+)(?:\s*[:.\-–—]\s*.*)?$/;

const SPECIAL_SECTION_HEADING_RE =
  /^(?:#{1,3}\s+)?(?:PR[OÓ]LOGO|Pr[oó]logo|EP[IÍ]LOGO|Ep[ií]logo|PREFACIO|Prefacio|INTRODUCCI[OÓ]N|Introducci[oó]n|INTERLUDIO|Interludio|NOTA\s+DEL\s+AUTOR|Nota\s+del\s+autor)(?:\s*[:.\-–—]\s*.*)?$/;

const ROMAN_HEADING_RE =
  /^(?:[IVXLCDM]{1,7})(?:\s*[:.\-–—]\s*.{1,90})?$/;

const NUMBERED_HEADING_RE =
  /^(?:[0-9]{1,3})\s*[:.\-–—]\s*[A-ZÁÉÍÓÚÑ«¿¡].{1,90}$/;

const MARKDOWN_HEADING_RE = /^(#{1,3})\s+(.+)$/;

const SCENE_DIVIDER_RE = /^(?:\*\s*\*\s*\*|-{3,}|—{2,}|_{3,}|~{3,})$/;

function cleanHeading(line: string): string {
  return line.replace(/^#{1,6}\s+/, "").trim();
}

function isAutoChapterHeading(
  line: string,
  prevBlank: boolean,
  nextBlank: boolean
): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 110) return false;
  if (SPANISH_CHAPTER_HEADING_RE.test(trimmed)) return true;
  if (SPECIAL_SECTION_HEADING_RE.test(trimmed)) return true;
  if (MARKDOWN_HEADING_RE.test(trimmed)) return true;
  if (prevBlank && ROMAN_HEADING_RE.test(trimmed)) {
    // Evita confundir la conjunción o pronombre "I" suelto si no hay línea en blanco después
    if (trimmed === "I" && !nextBlank) return false;
    return true;
  }
  if (prevBlank && nextBlank && NUMBERED_HEADING_RE.test(trimmed)) return true;
  return false;
}

/**
 * Divide una novela completa (texto plano o Markdown) en capítulos individuales.
 */
export function parseNovelIntoChapters(
  rawText: string,
  fallbackTitle = "Novela importada",
  mode: ChapterSplitMode = "auto"
): ParsedNovelResult {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  const now = new Date().toISOString();

  if (!normalized) {
    return {
      detectedTitle: fallbackTitle,
      chapters: [],
      totalWords: 0,
    };
  }

  const lines = normalized.split("\n");
  let detectedTitle = fallbackTitle;

  if (mode === "dividers") {
    const sections: string[] = [];
    let buffer: string[] = [];
    for (const line of lines) {
      if (SCENE_DIVIDER_RE.test(line.trim())) {
        const text = buffer.join("\n").trim();
        if (text) sections.push(text);
        buffer = [];
      } else {
        buffer.push(line);
      }
    }
    const tail = buffer.join("\n").trim();
    if (tail) sections.push(tail);

    const chapters: ChapterItem[] = sections.map((content, idx) => ({
      id: makeChapterId(idx + 1),
      number: idx + 1,
      title: `Capítulo ${idx + 1}`,
      summary: "",
      content,
      updatedAt: now,
    }));

    return {
      detectedTitle,
      chapters,
      totalWords: chapters.reduce((acc, c) => acc + countWordsInText(c.content), 0),
    };
  }

  // Detectar si la primera línea no vacía es un título general de la novela (# Título)
  // seguido más adelante por encabezados de capítulo.
  let startLine = 0;
  while (startLine < lines.length && !lines[startLine].trim()) {
    startLine++;
  }

  const firstLine = lines[startLine]?.trim() ?? "";
  const firstMd = firstLine.match(/^#\s+(.+)$/);
  if (firstMd) {
    const restHasHeadings = lines.slice(startLine + 1).some((ln, idx, arr) => {
      const t = ln.trim();
      if (!t) return false;
      if (mode === "markdown") return /^#{1,3}\s+/.test(t);
      const prevBlank = idx === 0 || !arr[idx - 1].trim();
      const nextBlank = idx === arr.length - 1 || !arr[idx + 1].trim();
      return isAutoChapterHeading(t, prevBlank, nextBlank);
    });
    if (restHasHeadings) {
      detectedTitle = firstMd[1].trim();
      startLine++;
    }
  }

  const rawChapters: { title: string; bodyLines: string[] }[] = [];
  let current: { title: string; bodyLines: string[] } | null = null;
  const preambleLines: string[] = [];

  for (let i = startLine; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const prevBlank = i === startLine || !lines[i - 1].trim();
    const nextBlank = i === lines.length - 1 || !lines[i + 1].trim();

    const isHeading =
      mode === "markdown"
        ? MARKDOWN_HEADING_RE.test(trimmed)
        : isAutoChapterHeading(trimmed, prevBlank, nextBlank);

    if (isHeading) {
      if (current) {
        rawChapters.push(current);
      } else if (preambleLines.join("\n").trim()) {
        // Si había texto antes del primer capítulo y no se detectó título,
        // si es una sola línea corta, tómala como título de la novela; si no, como prólogo.
        const preText = preambleLines.join("\n").trim();
        if (
          !firstMd &&
          preText.split("\n").length <= 2 &&
          preText.length <= 90
        ) {
          detectedTitle = preText.replace(/\n+/g, " ").trim();
        } else {
          rawChapters.push({
            title: "Prólogo / Apertura",
            bodyLines: [...preambleLines],
          });
        }
      }
      current = {
        title: cleanHeading(trimmed),
        bodyLines: [],
      };
    } else if (current) {
      current.bodyLines.push(line);
    } else {
      preambleLines.push(line);
    }
  }

  if (current) {
    rawChapters.push(current);
  }

  // Si no se detectó ningún encabezado de capítulo, mantener todo en Capítulo 1
  if (rawChapters.length === 0) {
    const fullBody = normalized;
    return {
      detectedTitle,
      chapters: [
        {
          id: makeChapterId(1),
          number: 1,
          title: "Capítulo 1",
          summary: "",
          content: fullBody,
          updatedAt: now,
        },
      ],
      totalWords: countWordsInText(fullBody),
    };
  }

  // Filtrar encabezados vacíos consecutivos (por ejemplo: "PARTE I" seguido inmediatamente de "Capítulo 1")
  const mergedChapters: { title: string; content: string }[] = [];
  for (let i = 0; i < rawChapters.length; i++) {
    const item = rawChapters[i];
    const content = item.bodyLines.join("\n").trim();
    if (!content && i < rawChapters.length - 1) {
      rawChapters[i + 1].title = `${item.title} — ${rawChapters[i + 1].title}`;
      continue;
    }
    mergedChapters.push({ title: item.title, content });
  }

  const chapters: ChapterItem[] = mergedChapters.map((item, idx) => ({
    id: makeChapterId(idx + 1),
    number: idx + 1,
    title: item.title || `Capítulo ${idx + 1}`,
    summary: "",
    content: item.content,
    updatedAt: now,
  }));

  return {
    detectedTitle,
    chapters,
    totalWords: chapters.reduce((acc, c) => acc + countWordsInText(c.content), 0),
  };
}

export interface IntegrationOptions {
  format: "txt" | "md";
  includeNovelTitle: boolean;
  includeChapterTitles: boolean;
  separator: "blank" | "asterisms" | "rule";
}

/**
 * Integra una lista ordenada de capítulos en un solo manuscrito continuo.
 */
export function integrateChaptersText(
  title: string,
  premise: string,
  chapters: ChapterItem[],
  options: IntegrationOptions
): string {
  const parts: string[] = [];
  const cleanTitle = title.trim() || "Novela sin título";

  if (options.includeNovelTitle) {
    if (options.format === "md") {
      parts.push(`# ${cleanTitle}`);
      if (premise.trim()) {
        parts.push(`> ${premise.trim()}`);
      }
    } else {
      parts.push(cleanTitle.toUpperCase());
      if (premise.trim()) {
        parts.push(premise.trim());
      }
    }
  }

  const chapterDivider =
    options.separator === "asterisms"
      ? "\n\n* * *\n\n"
      : options.separator === "rule"
        ? "\n\n---\n\n"
        : "\n\n\n";

  const renderedChapters = chapters.map((ch) => {
    const body = (ch.content ?? "").trim();
    if (!options.includeChapterTitles) {
      return body;
    }
    const chTitle = ch.title.trim() || `Capítulo ${ch.number}`;
    if (options.format === "md") {
      return `## ${chTitle}\n\n${body}`;
    }
    return `${chTitle}\n\n${body}`;
  });

  if (parts.length > 0 && renderedChapters.length > 0) {
    return `${parts.join("\n\n")}\n\n${renderedChapters.join(chapterDivider)}\n`;
  }
  return `${renderedChapters.join(chapterDivider)}\n`;
}
