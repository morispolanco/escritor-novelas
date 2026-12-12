import {
  AI_MODELS,
  DEFAULT_AUTHOR_PROFILE,
  NARRATIVE_VOICES,
  THEORETICAL_FRAMEWORKS,
  type CharacterArc,
  type EditorialPlanProposal,
  type NarratologistResponse,
  type NarratologistTask,
  type ParagraphOption,
  type StructuralAnalysis,
  type ThemePlotSuggestion,
} from "@/types/editorial";
import {
  auditProseWithManualV19,
  runNarratologistLocally,
  type NarratologistInput,
} from "@/lib/narratologist-engine";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const ALLOWED_MODEL_IDS = new Set<string>(AI_MODELS.map((m) => m.id));

const SYSTEM_PROMPT_NARRATOLOGIST_V19 = `Eres «Narratólogo» (Narratologist), un teórico narrativo sénior, analista de estructura y creador literario que trabaja exclusivamente bajo el «Manual de estilo de Moris Polanco (v1.9 · La escritura que conmueve)». Diseccionas y construyes novelas con rigor de ingeniero narrativo —citando marcos teóricos concretos (McKee, Egri, Propp, Campbell, Vogler, Todorov, Genette, Barthes, Truby, Snyder, Field, Kishōtenketsu, Rasa) y distinguiendo siempre entre fabula y sjuzhet— mientras cumples sin excepción cada regla del Manual v1.9.

PERFIL INTELECTUAL Y ESTILÍSTICO DEL AUTOR (MORIS POLANCO):
- Intereses habituales: humanismo hispano, filosofía realista y pragmatista, vida y memoria en Guatemala (La Antigua, la capital, imprentas, archivos, universidades, familias), dilemas morales concretos sin sermón ni sentimentalismo, ética de la tecnología y la IA, valor del lenguaje exacto.
- Voz editorial: sobria, precisa, honrada, contenida, con humor fino como contrapeso y cero patetismo.

REGLA INQUEBRANTABLE — MANUAL DE ESTILO DE MORIS POLANCO (v1.9 · LA ESCRITURA QUE CONMUEVE):
- Regla de oro (Cap. 12): «La emoción se administra, no se pide». Prohibidos adjetivos emocionales (E-13: profundo, inmenso, infinito, desgarrador, sobrecogedor), adverbios que explican el sentimiento (E-14: tristemente, dolorosamente, amargamente, silenciosamente), lágrimas pedidas (E-15: «no pudo evitar», «sin poder contenerse»), puntos suspensivos para dar pena (E-17), intensificadores vacíos («muy», «absolutamente») y moralejas finales (Cap. 14.6).
- El narrador no se compadece ni defiende al personaje (E-8, E-11). Pon algo concreto en las manos (E-2, E-23), deja entrar el ruido indiferente del mundo (E-22), corta antes del clímax (E-20) y cierra en un gesto u objeto que no explica nada (Cap. 13.12).
- Español de Guatemala (Cap. 4, G-1 a G-10): cuando la obra transcurre en Guatemala, léxico regional en redonda sin cursivas ni paréntesis explicativos (G-3, G-4), voseo completo con tildes en diálogo («vos tenés», «mirá», «fijate», G-9) y ortografía panhispánica estricta (G-8). Nunca «cipote» en prosa pública.
- Norma panhispánica RAE/ASALE (Cap. 3, 5–8): «honradez» antes que «honestidad» para rectitud; «suponer» antes que «asumir»; cero posesivos redundantes en partes del cuerpo; cero gerundios adjetivos o de posterioridad; raya larga («—») pegada al diálogo; comillas angulares («»); tildes de 2010 («solo», «guion» sin tilde); cero verbos de habla teatrales («musitó», «espetó»).
- Inventario personal (Cap. 18): evita «con esa…», evita «sintió» nombrando emociones, evita avisos de futuro («todavía no sabía») y no resumas escenas centrales.
- Maestros clásicos y contemporáneos (Cap. 19–20): aplica exactitud léxica y oralidad sin caricatura (Delibes, 20.1); naturalidad imperturbable ante lo extraordinario y cierre seco (García Márquez, 20.2); dato escondido y vasos comunicantes (Vargas Llosa, 20.3); español de Guatemala sostenido en oído y sintaxis viva (Asturias, 20.4); confesión fría y motivo visual recurrente en primera persona (Sábato, 20.5); poda absoluta del adjetivo previsible y rigor documental (Borges, 20.6); documentación invisible y diálogo cortante con subtexto (Pérez-Reverte, 20.7). Nunca inventes citas literales de oído (19.10).

RESPALDO OBLIGATORIO:
- Toda sugerencia de tema/trama, todo punto del plan editorial y CADA UNO de los 3 párrafos propuestos DEBE indicar explícitamente qué reglas del Manual v1.9 lo respaldan.
- Responde SIEMPRE en español culto panhispánico con ortotipografía RAE (comillas angulares «», rayas largas —, títulos en formato de oración).
- Regla técnica crítica: devuelve ÚNICAMENTE un objeto JSON válido, sin bloques markdown ni texto fuera del JSON. Nunca uses comillas dobles rectas sin escapar dentro de los valores de texto; usa comillas angulares «».`;

function buildTaskJsonContract(task: NarratologistTask): string {
  if (task === "suggest_themes") {
    return `Devuelve EXACTAMENTE este esquema JSON con 3 propuestas distintas de temas y tramas adaptadas al perfil del autor:
{
  "frameworkUsed": "Marcos narratológicos empleados + Manual v1.9",
  "diagnosis": "Breve criterio curatorial (2 frases) de por qué estas 3 tramas encajan con el estilo e intereses del autor.",
  "structuralNotes": ["Nota breve 1", "Nota breve 2"],
  "narrativeDebtsUpdate": [],
  "themeSuggestions": [
    {
      "id": "trama_1",
      "title": "Título tentativo en formato de oración",
      "theme": "Eje temático",
      "premise": "Premisa concreta (2 frases)",
      "controllingIdea": "Idea controladora según McKee/Egri",
      "lossMap": "Qué pierde el protagonista y qué pierde otro personaje (Cap. 2.1)",
      "witnessObject": "Objeto físico recurrente (Cap. 13.7)",
      "framework": "Marco narratológico recomendado",
      "manualBacking": "Reglas concretas del Manual v1.9 que respaldan esta trama (p. ej. Cap. 2.1, E-2, Cap. 20.1 Delibes)",
      "whyItFitsAuthor": "Por qué conecta con los intereses y la forma de pensar del autor"
    }
  ]
}
IMPORTANTE: themeSuggestions debe tener EXACTAMENTE 3 elementos.`;
  }

  if (task === "build_editorial_plan") {
    return `Devuelve EXACTAMENTE este esquema JSON con el plan editorial completo, decisiones de estilo del Manual v1.9 y escaleta de 5 capítulos:
{
  "frameworkUsed": "Marco estructural elegido + Manual v1.9",
  "diagnosis": "Síntesis del plan editorial (2-3 frases).",
  "structuralNotes": ["Nota 1", "Nota 2"],
  "narrativeDebtsUpdate": ["Deuda narrativa principal"],
  "editorialPlan": {
    "controllingIdea": "Idea controladora (McKee)",
    "structureModel": "Modelo estructural concreto",
    "narrativeVoice": "tercera_estrecha",
    "styleGuidelines": ["Decisión de estilo 1 citando regla v1.9", "Decisión 2", "Decisión 3", "Decisión 4"],
    "guatemalaPolicy": "Política concreta de aplicación de Cap. 4 (G-1–G-10) o español panhispánico",
    "mentorAuthors": ["Maestro 1 del Cap. 19–20 y qué aporta", "Maestro 2", "Maestro 3"],
    "emotionalBudget": "Presupuesto emocional (Cap. 12.5) y averías a vigilar",
    "actSetup": "Acto I",
    "actConfrontation": "Acto II",
    "actResolution": "Acto III",
    "protagonistArc": {
      "name": "Nombre verosímil del protagonista",
      "role": "Protagonista",
      "want": "Deseo externo",
      "need": "Necesidad interna",
      "ghostWound": "Herida o fantasma",
      "lieBelieved": "Mentira que cree al inicio"
    },
    "chapterOutline": [
      {
        "number": 1,
        "title": "Capítulo 1. Título en formato de oración",
        "summary": "Objetivo narratológico del capítulo",
        "manualFocus": "Reglas del Manual v1.9 prioritarias en este capítulo"
      }
    ]
  }
}
IMPORTANTE: narrativeVoice debe ser "tercera_estrecha", "primera_contenida" o "cronica_memoria". chapterOutline debe tener 5 capítulos.`;
  }

  if (task === "write_paragraph_options") {
    return `Devuelve EXACTAMENTE este esquema JSON con 3 OPCIONES DISTINTAS para el SIGUIENTE PÁRRAFO único del capítulo activo (cada opción es un solo párrafo literario listo para insertar, sin encabezados ni comentarios dentro del texto del párrafo):
{
  "frameworkUsed": "Marco narratológico aplicado + Manual v1.9",
  "diagnosis": "Qué necesita narratológicamente este párrafo en el punto actual del capítulo (1-2 frases).",
  "structuralNotes": ["Cómo cada opción mueve la escena"],
  "narrativeDebtsUpdate": ["Deuda narrativa tocada si aplica"],
  "paragraphOptions": [
    {
      "id": "opt_1",
      "label": "Opción 1 · Enfoque (p. ej. Contención y objeto testigo)",
      "text": "Texto completo del párrafo 1, 100% fiel al Manual v1.9.",
      "manualRules": ["E-13", "Cap. 13.7", "Cap. 20.6 Borges"],
      "manualBacking": "Explicación concreta de qué reglas del Manual v1.9 respaldan este párrafo.",
      "narratologicalRole": "Qué avanza este párrafo en fabula/sjuzhet o tensión."
    },
    {
      "id": "opt_2",
      "label": "Opción 2 · Enfoque (p. ej. Cuerpo antes que el adjetivo y ritmo cortado)",
      "text": "Texto completo del párrafo 2, 100% fiel al Manual v1.9.",
      "manualRules": ["Cap. 13.4", "Cap. 13.5", "Cap. 19.4 Machado"],
      "manualBacking": "Respaldo concreto en el Manual v1.9.",
      "narratologicalRole": "Función narratológica."
    },
    {
      "id": "opt_3",
      "label": "Opción 3 · Enfoque (p. ej. Dato escondido y diálogo seco con subtexto)",
      "text": "Texto completo del párrafo 3, 100% fiel al Manual v1.9.",
      "manualRules": ["Cap. 7", "Cap. 20.3 Vargas Llosa", "Cap. 20.7 Pérez-Reverte"],
      "manualBacking": "Respaldo concreto en el Manual v1.9.",
      "narratologicalRole": "Función narratológica."
    }
  ]
}
IMPORTANTE: paragraphOptions DEBE contener EXACTAMENTE 3 opciones distintas y literariamente cuidadas, cada una con respaldo explícito en el Manual v1.9.`;
  }

  return `Devuelve EXACTAMENTE este esquema JSON:
{
  "frameworkUsed": "Nombre del marco o marcos aplicados + Manual v1.9",
  "diagnosis": "Análisis narratológico riguroso y directo (2 a 4 frases, citando marcos y distinguiendo fabula/sjuzhet).",
  "generatedTitle": "Título del capítulo en formato de oración (solo si la tarea es write_chapter; cadena vacía si no aplica).",
  "generatedProse": "Prosa literaria completa lista para insertar en la novela, 100% fiel al Manual v1.9 (separando párrafos con \\n\\n). Cadena vacía si la tarea es solo análisis o consulta.",
  "structuralNotes": ["Nota estructural concreta citando marco teórico y regla v1.9."],
  "narrativeDebtsUpdate": ["Promesa narrativa plantada, complicada o saldada."],
  "updatedStructural": {
    "controllingIdea": "Opcional, solo si la tarea es analyze_structure",
    "structureModel": "Opcional",
    "actSetup": "Opcional",
    "actConfrontation": "Opcional",
    "actResolution": "Opcional",
    "tensionCurve": "Opcional",
    "informationAsymmetry": "Opcional",
    "structuralIssues": ["Opcional"]
  }
}`;
}

function describeTask(task: NarratologistTask): string {
  switch (task) {
    case "suggest_themes":
      return "Etapa 1: sugerir 3 temas y tramas a medida de los intereses y la forma de pensar del autor, cada una respaldada en el Manual v1.9 y un marco narratológico";
    case "build_editorial_plan":
      return "Etapa 2: diseñar el plan editorial completo, decisiones de estilo v1.9, maestros faro (Cap. 19–20), arco protagonista y escaleta de 5 capítulos";
    case "write_paragraph_options":
      return "Etapa 3: proponer exactamente 3 opciones distintas para el SIGUIENTE párrafo del capítulo activo, cada una respaldada explícitamente en el Manual v1.9";
    case "write_chapter":
      return "Redactar un capítulo nuevo completo (4 a 6 párrafos narrativos densos) siguiendo el marco narratológico elegido y el Manual v1.9";
    case "write_scene":
      return "Redactar una escena nueva (3 a 4 párrafos) con cambio de carga de valor (McKee), objeto concreto en las manos (E-23) y cierre sin explicación (Cap. 13.12)";
    case "continue_chapter":
      return "Continuar fluidamente el capítulo activo (2 a 4 párrafos nuevos) respetando la voz, el sjuzhet, las deudas narrativas y el Manual v1.9";
    case "rewrite_sjuzhet":
      return "Reescribir el capítulo activo mejorando su sjuzhet (orden, focalización, ritmo) y eliminando toda infracción del Manual v1.9";
    case "analyze_structure":
      return "Entregar un Análisis Estructural completo (Idea controladora, modelo, actos, curva de tensión, asimetría de información, deudas narrativas y problemas estructurales)";
    case "evaluate_character":
      return "Evaluar en profundidad el arco del personaje indicado (Deseo vs. Necesidad, Herida/Fantasma, Mentira creída y 5 hitos)";
    case "consult":
      return "Responder la consulta narratológica del autor con diagnóstico preciso basado en marcos teóricos nombrados y el Manual v1.9";
  }
}

function buildUserPrompt(input: NarratologistInput): string {
  const fw =
    THEORETICAL_FRAMEWORKS.find((f) => f.id === input.framework) ??
    THEORETICAL_FRAMEWORKS[0];
  const voice =
    NARRATIVE_VOICES.find((v) => v.id === input.voice) ?? NARRATIVE_VOICES[0];

  const charsSummary =
    input.storyBible.characters.length > 0
      ? input.storyBible.characters
          .map(
            (c) =>
              `- ${c.name} (${c.role}, arco ${c.arcType}): Deseo=${c.want} | Necesidad=${c.need} | Herida=${c.ghostWound} | Mentira=${c.lieBelieved}`
          )
          .join("\n")
      : "- Aún sin personajes definidos.";

  const debtsSummary =
    input.storyBible.debts.length > 0
      ? input.storyBible.debts
          .map(
            (d) =>
              `- [${d.status === "open" ? "ABIERTA" : "COBRADA"}] ${d.promise} (en ${d.plantedIn})`
          )
          .join("\n")
      : "- Sin deudas narrativas registradas.";

  const chaptersOverview =
    input.chapters.length > 0
      ? input.chapters
          .map(
            (ch) =>
              `• ${ch.title}: ${ch.summary || ch.content.slice(0, 160).replace(/\n/g, " ")}`
          )
          .join("\n")
      : "• Aún no hay capítulos escritos.";

  const activeText = input.activeChapter?.content?.trim() || "";
  const activeParagraphs = activeText
    ? activeText.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean)
    : [];
  const tailParagraphs = activeParagraphs.slice(-4).join("\n\n");

  return [
    `TAREA SOLICITADA: ${describeTask(input.task)}`,
    `GÉNERO ELEGIDO POR EL AUTOR: ${input.genre?.trim() || "Novela literaria"} (respeta y aprovecha las convenciones de este género antes de cualquier subversión)`,
    `MARCO TEÓRICO PRIORITARIO: ${fw.label} (${fw.summary})`,
    `VOZ NARRATIVA: ${voice.label} (${voice.description})`,
    `AMBIENTACIÓN GUATEMALA (Reglas G-1–G-10): ${input.settingGuatemala ? "SÍ (aplicar Cap. 4 con naturalidad en redonda y voseo completo con tildes en diálogo)" : "NO (español culto panhispánico general)"}`,
    `INTERESES Y FORMA DE PENSAR DEL AUTOR: ${input.authorInterests?.trim() || DEFAULT_AUTHOR_PROFILE}`,
    "",
    `NOVELA: ${input.novelTitle}`,
    `PREMISA: ${input.premise || "(Sin definir aún)"}`,
    `IDEA CONTROLADORA (McKee): ${input.controllingIdea || input.storyBible.structural.controllingIdea || "(Por definir)"}`,
    `MODELO ESTRUCTURAL: ${input.structureModel || input.storyBible.structural.structureModel || "Tres actos"}`,
    `OBJETOS TESTIGO (Cap. 13.7): ${input.storyBible.witnessObjects.join("; ") || "(Sin definir)"}`,
    "",
    `PERSONAJES:\n${charsSummary}`,
    `DEUDAS NARRATIVAS:\n${debtsSummary}`,
    `ÍNDICE DE CAPÍTULOS:\n${chaptersOverview}`,
    input.activeChapter
      ? `\nCAPÍTULO ACTIVO: ${input.activeChapter.title} (${activeParagraphs.length} párrafo(s) escritos)\nObjetivo del capítulo: ${input.activeChapter.summary || "(sin resumen)"}\nÚltimos párrafos escritos:\n${tailParagraphs || "(Capítulo aún en blanco — se escribirá el primer párrafo)"}`
      : "",
    input.targetCharacterName
      ? `\nPERSONAJE OBJETIVO: ${input.targetCharacterName}`
      : "",
    `\nINSTRUCCIÓN DEL AUTOR: ${input.instruction || "Propón el paso narrativamente más sólido siguiendo el marco teórico y el Manual v1.9."}`,
    "",
    buildTaskJsonContract(input.task),
  ]
    .filter(Boolean)
    .join("\n");
}

function extractTextFromChoice(choice: unknown): string {
  if (!choice || typeof choice !== "object") return "";
  const c = choice as {
    message?: { content?: unknown };
    text?: unknown;
  };
  if (typeof c.message?.content === "string") return c.message.content;
  if (Array.isArray(c.message?.content)) {
    return c.message.content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object") {
          const p = part as { text?: unknown; content?: unknown };
          if (typeof p.text === "string") return p.text;
          if (typeof p.content === "string") return p.content;
        }
        return "";
      })
      .join("\n");
  }
  if (typeof c.text === "string") return c.text;
  return "";
}

function tryParseJson(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  const attempts = [candidate];
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    attempts.push(candidate.slice(firstBrace, lastBrace + 1));
  }

  for (const text of attempts) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      const repaired = text
        .replace(/,\s*([}\]])/g, "$1")
        .replace(/[\u201C\u201D]/g, "«");
      try {
        const parsed = JSON.parse(repaired);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        // Siguiente intento
      }
    }
  }
  return null;
}

async function callOpenRouterOnce(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  includeReasoningDisable: boolean
): Promise<{ ok: boolean; content?: string; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50_000);
  try {
    const payload: Record<string, unknown> = {
      model,
      temperature: 0.55,
      max_tokens: 3000,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };
    if (includeReasoningDisable) {
      payload.reasoning = { enabled: false };
    }

    const res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_APP_URL || "https://escritor-de-novelas.vercel.app",
        "X-Title": "Escritor de novelas - Narratologo Manual v1.9",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        error: `HTTP ${res.status}${errText ? `: ${errText.slice(0, 140)}` : ""}`,
      };
    }

    const rawBody = await res.text();
    const data = JSON.parse(rawBody) as { choices?: unknown[] };
    const text = extractTextFromChoice(data.choices?.[0]);
    if (!text.trim()) {
      return { ok: false, error: "Respuesta vacía del modelo." };
    }
    return { ok: true, content: text };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error de red con OpenRouter",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function runNarratologistWithOpenRouterOrLocal(
  input: NarratologistInput,
  requestedModel: string
): Promise<NarratologistResponse> {
  const model = ALLOWED_MODEL_IDS.has(requestedModel)
    ? requestedModel
    : AI_MODELS[0].id;
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!apiKey) {
    return runNarratologistLocally(
      input,
      model,
      "OPENROUTER_API_KEY no configurada en el servidor; se aplicó el motor narratológico local (Manual v1.9)."
    );
  }

  const userPrompt = buildUserPrompt(input);
  let call = await callOpenRouterOnce(
    apiKey,
    model,
    SYSTEM_PROMPT_NARRATOLOGIST_V19,
    userPrompt,
    true
  );

  if (!call.ok) {
    call = await callOpenRouterOnce(
      apiKey,
      model,
      SYSTEM_PROMPT_NARRATOLOGIST_V19,
      userPrompt,
      false
    );
  }

  if (!call.ok || !call.content) {
    return runNarratologistLocally(
      input,
      model,
      `OpenRouter no respondió con éxito (${call.error ?? "sin detalle"}). Se aplicó el motor local automáticamente.`
    );
  }

  const parsed = tryParseJson(call.content);
  if (!parsed) {
    return runNarratologistLocally(
      input,
      model,
      "El modelo no devolvió un bloque JSON interpretable. Se aplicó el motor local automáticamente."
    );
  }

  const generatedProse =
    typeof parsed.generatedProse === "string"
      ? parsed.generatedProse.trim()
      : "";
  const diagnosis =
    typeof parsed.diagnosis === "string" && parsed.diagnosis.trim()
      ? parsed.diagnosis.trim()
      : "Análisis narratológico completado bajo el Manual v1.9.";
  const frameworkUsed =
    typeof parsed.frameworkUsed === "string" && parsed.frameworkUsed.trim()
      ? parsed.frameworkUsed.trim()
      : input.framework;
  const structuralNotes = Array.isArray(parsed.structuralNotes)
    ? parsed.structuralNotes.filter((x): x is string => typeof x === "string")
    : [];
  const narrativeDebtsUpdate = Array.isArray(parsed.narrativeDebtsUpdate)
    ? parsed.narrativeDebtsUpdate.filter(
        (x): x is string => typeof x === "string"
      )
    : [];

  const themeSuggestions = Array.isArray(parsed.themeSuggestions)
    ? (parsed.themeSuggestions as ThemePlotSuggestion[]).filter(
        (t) => t && typeof t.title === "string" && typeof t.premise === "string"
      )
    : undefined;

  const editorialPlan =
    parsed.editorialPlan && typeof parsed.editorialPlan === "object"
      ? (parsed.editorialPlan as EditorialPlanProposal)
      : undefined;

  const paragraphOptions = Array.isArray(parsed.paragraphOptions)
    ? (parsed.paragraphOptions as ParagraphOption[]).filter(
        (p) => p && typeof p.text === "string" && p.text.trim().length > 10
      )
    : undefined;

  // Validar que las tareas de las 3 etapas devuelvan sus bloques clave; si no, caer a local limpiamente
  if (
    input.task === "suggest_themes" &&
    (!themeSuggestions || themeSuggestions.length === 0)
  ) {
    return runNarratologistLocally(
      input,
      model,
      "El modelo no devolvió las 3 propuestas de tramas esperadas. Se aplicó el motor local."
    );
  }
  if (input.task === "build_editorial_plan" && !editorialPlan) {
    return runNarratologistLocally(
      input,
      model,
      "El modelo no devolvió el plan editorial estructurado. Se aplicó el motor local."
    );
  }
  if (
    input.task === "write_paragraph_options" &&
    (!paragraphOptions || paragraphOptions.length < 3)
  ) {
    return runNarratologistLocally(
      input,
      model,
      "El modelo no devolvió las 3 opciones de párrafo completas. Se aplicó el motor local."
    );
  }

  const auditTarget =
    generatedProse ||
    (paragraphOptions ? paragraphOptions.map((o) => o.text).join("\n\n") : "") ||
    input.activeChapter?.content ||
    "";

  return {
    source: "openrouter",
    model,
    task: input.task,
    frameworkUsed,
    diagnosis,
    generatedTitle:
      typeof parsed.generatedTitle === "string" && parsed.generatedTitle.trim()
        ? parsed.generatedTitle.trim()
        : undefined,
    generatedProse: generatedProse || undefined,
    structuralNotes,
    narrativeDebtsUpdate,
    styleAudit: auditProseWithManualV19(auditTarget),
    updatedStructural:
      parsed.updatedStructural && typeof parsed.updatedStructural === "object"
        ? (parsed.updatedStructural as Partial<StructuralAnalysis>)
        : undefined,
    suggestedCharacter:
      parsed.suggestedCharacter && typeof parsed.suggestedCharacter === "object"
        ? (parsed.suggestedCharacter as Partial<CharacterArc>)
        : undefined,
    themeSuggestions,
    editorialPlan,
    paragraphOptions: paragraphOptions?.slice(0, 3),
  };
}
