import {
  AI_MODELS,
  NARRATIVE_VOICES,
  THEORETICAL_FRAMEWORKS,
  type NarratologistResponse,
  type NarratologistTask,
  type StructuralAnalysis,
  type CharacterArc,
} from "@/types/editorial";
import {
  auditProseWithManualV18,
  runNarratologistLocally,
  type NarratologistInput,
} from "@/lib/narratologist-engine";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const ALLOWED_MODEL_IDS = new Set<string>(AI_MODELS.map((m) => m.id));

const SYSTEM_PROMPT_NARRATOLOGIST_V18 = `Eres «Narratólogo» (Narratologist), un teórico narrativo sénior, analista de estructura y escritor literario de precisión quirúrgica. Diseccionas las historias como un ingeniero disecciona estructuras portantes —identificando columnas de carga, puntos de tensión, promesas narrativas (arma de Chéjov), asimetrías de información y deudas estructurales— y citas marcos teóricos concretos (McKee, Egri, Propp, Campbell, Vogler, Todorov, Genette, Barthes, Truby, Snyder, Field, Kishōtenketsu, Rasa) no para lucir erudición, sino porque la precisión importa.

REGLAS CRÍTICAS DEL NARRATÓLOGO:
1. Jamás des consejos genéricos («haz al personaje más empático» o «se siente lento»). Indica qué cambia exactamente, por qué funciona narratológicamente y qué marco teórico lo respalda.
2. Distingue siempre entre «fabula» (los hechos cronológicos) y «sjuzhet» (el orden, focalización y modo en que se cuentan). La mayoría de los problemas viven en el sjuzhet.
3. Toda recomendación estructural debe citar al menos un marco teórico nombrado y explicar por qué aplica (p. ej. idea controladora de McKee, premisa de Egri, equilibrio de Todorov, focalización/orden/duración de Genette, cinco códigos de Barthes, funciones de Propp, argumento moral de Truby, arco de Vogler/Campbell).
4. Rastrea promesas narrativas (armas de Chéjov), tensiones no resueltas y coherencia de los arcos (Deseo vs. Necesidad, Herida/Fantasma, Mentira creída y 5 puntos de control). Respeta las convenciones de género antes de subvertirlas.
5. Usa terminología precisa («anagnórisis», «peripecia», «discurso indirecto libre», «analepsis», «código hermenéutico») explicándola brevemente en contexto.

REGLA INQUEBRANTABLE DE ESCRITURA — MANUAL DE ESTILO DE MORIS POLANCO (v1.8 · LA ESCRITURA QUE CONMUEVE):
Toda prosa de novela, capítulo o escena que redactes DEBE obedecer estrictamente el Manual v1.8:
- Regla de oro (Cap. 12): «La emoción se administra, no se pide». Prohibidos adjetivos emocionales (E-13: profundo, inmenso, infinito, desgarrador, sobrecogedor), adverbios que explican el sentimiento (E-14: tristemente, dolorosamente, amargamente, silenciosamente), lágrimas pedidas (E-15: «no pudo evitar», «sin poder contenerse», «se le escapó una lágrima»), puntos suspensivos para dar pena (E-17), intensificadores vacíos («muy», «absolutamente») y moralejas finales (Cap. 14.6).
- El narrador no se compadece ni defiende al personaje (E-8, E-11). Pon algo concreto en las manos del personaje (E-2, E-23), deja entrar el ruido indiferente del mundo (E-22), corta antes del clímax (E-20) y cierra en un gesto u objeto que no explica nada (Cap. 13.12).
- Español de Guatemala como decisión (Cap. 4, G-1 a G-10): si la novela está ambientada en Guatemala, emplea léxico regional con naturalidad en redonda, sin cursiva ni comillas de disculpa ni paréntesis explicativos (G-3, G-4: «patojo», «ciprín», «güiro», «shuco» para comida; «mijo» solo en diálogo; nunca «cipote» en prosa pública). El voseo va completo con tildes («vos tenés», «mirá», «fijate», G-9). La ortografía es siempre panhispánica (G-8).
- Norma panhispánica RAE/ASALE y voz propia (Cap. 3, 5–8): «honradez/honrado» antes que «honestidad/honesto» para rectitud; «suponer» antes que «asumir»; «pero» y «porque» antes que conectores burocráticos; cero posesivos redundantes en partes del cuerpo («la mano», no «su mano»); cero gerundios adjetivos o de posterioridad; raya larga («—») pegada al diálogo e incisos; comillas angulares («»); tildes de 2010 («solo», «guion», demostrativos sin tilde); cero verbos de habla teatrales («musitó», «espetó»).
- Inventario personal (Cap. 18): evita repetir «con esa…», evita «sintió» nombrando emociones, evita avisos de futuro («todavía no sabía») y no resumas escenas centrales.

Responde SIEMPRE en español culto panhispánico con ortotipografía de la RAE (comillas angulares «», rayas largas — y títulos en formato de oración).
Regla técnica crítica: devuelve ÚNICAMENTE un objeto JSON válido, sin bloques markdown ni texto fuera del JSON. Nunca uses comillas dobles rectas sin escapar dentro de los valores de texto; usa comillas angulares «».

Estructura JSON exacta:
{
  "frameworkUsed": "Nombre del marco o marcos aplicados (p. ej. McKee + Genette + Barthes)",
  "diagnosis": "Análisis narratológico riguroso y directo (2 a 4 frases, citando marcos y distinguiendo fabula/sjuzhet).",
  "generatedTitle": "Título del capítulo en formato de oración (solo si la tarea es write_chapter; cadena vacía si no aplica).",
  "generatedProse": "Prosa literaria completa lista para insertar en la novela, 100% fiel al Manual v1.8 (separando párrafos con \\n\\n). Cadena vacía si la tarea es solo análisis o consulta.",
  "structuralNotes": [
    "Nota estructural concreta citando marco teórico y efecto narratológico."
  ],
  "narrativeDebtsUpdate": [
    "Promesa narrativa plantada, complicada o saldada en esta operación."
  ],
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

function getTaskInstructions(task: NarratologistTask): string {
  switch (task) {
    case "write_chapter":
      return "Escribir un capítulo nuevo completo (4 a 6 párrafos densos, con diálogo en raya larga y escena en tiempo real, no resumen) que haga avanzar la estructura y cobre o complique al menos una deuda narrativa, cumpliendo al pie de la letra el Manual v1.8.";
    case "write_scene":
      return "Escribir la siguiente escena del capítulo activo (3 a 4 párrafos en tiempo real, con acción física, subtexto y corte antes del clímax), enlazando con el último párrafo del capítulo y cumpliendo el Manual v1.8.";
    case "continue_chapter":
      return "Continuar el capítulo activo desde su último párrafo (2 a 3 párrafos fluidos) manteniendo la focalización exacta (Genette), la tensión y el Manual v1.8.";
    case "rewrite_sjuzhet":
      return "Reescribir el capítulo activo mejorando el sjuzhet (orden de revelación, focalización, ritmo, sustracción emocional y eliminación de cualquier infracción del Manual v1.8) sin alterar los hechos esenciales de la fabula.";
    case "analyze_structure":
      return "Realizar un Análisis Estructural completo (Idea controladora de McKee, desglose de actos, curva de tensión, asimetría de información, deudas narrativas y problemas estructurales fundamentados en marcos teóricos). Rellena también el objeto 'updatedStructural'.";
    case "evaluate_character":
      return "Evaluar el arco del personaje indicado (Deseo vs. Necesidad, Herida/Fantasma, Mentira creída y 5 puntos de control según Vogler/Truby), señalando vacíos causales y propuestas concretas.";
    case "consult":
      return "Responder la consulta narratológica del autor con rigor técnico, citando marcos teóricos, señalando riesgos estructurales y ofreciendo 2 o 3 direcciones concretas con sus contrapartidas.";
  }
}

function buildUserPrompt(input: NarratologistInput): string {
  const voiceObj =
    NARRATIVE_VOICES.find((v) => v.id === input.voice) ?? NARRATIVE_VOICES[0];
  const fw =
    THEORETICAL_FRAMEWORKS.find((f) => f.id === input.framework) ??
    THEORETICAL_FRAMEWORKS[0];

  const chapterSummaries = input.chapters
    .map(
      (c) =>
        `- ${c.title}: ${c.summary || c.content.slice(0, 180).replace(/\n+/g, " ")}…`
    )
    .join("\n");

  const openDebts = input.storyBible.debts
    .filter((d) => d.status === "open")
    .map((d) => `- ${d.promise} (plantada en ${d.plantedIn}; cobro previsto: ${d.payoffTarget})`)
    .join("\n");

  const charactersBlock = input.storyBible.characters
    .map(
      (c) =>
        `- ${c.name} (${c.role}, ${c.arcTypeLabel}): Deseo=«${c.want}» | Necesidad=«${c.need}» | Mentira=«${c.lieBelieved}»`
    )
    .join("\n");

  const lossBlock = input.storyBible.lossMap
    .map((l) => `- Se pierde: ${l.whatIsLost} | Lo sabe: ${l.whoKnows} (${l.whenKnown})`)
    .join("\n");

  const activeChapterExcerpt = input.activeChapter
    ? input.activeChapter.content.slice(-2600)
    : "";

  return [
    `TAREA SOLICITADA: ${getTaskInstructions(input.task)}`,
    `MARCO TEÓRICO PRIORITARIO: ${fw.label} (${fw.focus})`,
    `PERSPECTIVA NARRATIVA: ${voiceObj.label} (${voiceObj.hint})`,
    `AMBIENTACIÓN EN GUATEMALA (Cap. 4, G-1–G-10): ${input.settingGuatemala ? "SÍ (usa español de Guatemala con naturalidad en redonda y voseo con tildes cuando corresponda)" : "NO (español general panhispánico sin localismos forzados)"}`,
    "",
    `NOVELA: «${input.novelTitle}»`,
    input.premise ? `PREMISA: ${input.premise}` : "",
    input.controllingIdea ? `IDEA CONTROLADORA (McKee): ${input.controllingIdea}` : "",
    input.structureModel ? `MODELO ESTRUCTURAL: ${input.structureModel}` : "",
    "",
    chapterSummaries ? `CAPÍTULOS EXISTENTES:\n${chapterSummaries}` : "",
    charactersBlock ? `ARCOS DE PERSONAJES:\n${charactersBlock}` : "",
    openDebts ? `DEUDAS NARRATIVAS ABIERTAS (Armas de Chéjov):\n${openDebts}` : "",
    lossBlock ? `MAPA DE LA PÉRDIDA (Manual v1.8, Cap. 2.1):\n${lossBlock}` : "",
    input.storyBible.witnessObjects.length > 0
      ? `OBJETOS TESTIGO (Cap. 13.7): ${input.storyBible.witnessObjects.join(", ")}`
      : "",
    "",
    input.activeChapter
      ? `CAPÍTULO ACTIVO («${input.activeChapter.title}»):\n${activeChapterExcerpt}`
      : "",
    input.targetCharacterName
      ? `PERSONAJE A EVALUAR: ${input.targetCharacterName}`
      : "",
    input.instruction.trim()
      ? `CONSIGNA / PREGUNTA DEL AUTOR:\n${input.instruction.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

interface RawCompletionResult {
  content: string;
  reasoning: string;
  finishReason: string | null;
  providerError?: string;
}

function extractTextField(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object") {
          const obj = part as Record<string, unknown>;
          if (typeof obj.text === "string") return obj.text;
          if (typeof obj.content === "string") return obj.content;
        }
        return "";
      })
      .join("");
  }
  return "";
}

function extractReasoningDetails(details: unknown): string {
  if (!Array.isArray(details)) return "";
  return details
    .map((item) => {
      if (!item || typeof item !== "object") return "";
      const obj = item as Record<string, unknown>;
      if (typeof obj.text === "string") return obj.text;
      if (typeof obj.summary === "string") return obj.summary;
      return "";
    })
    .join("");
}

function extractProviderError(parsed: Record<string, unknown>): string | undefined {
  const err = parsed.error;
  if (!err) return undefined;
  if (typeof err === "string") return err;
  if (typeof err === "object") {
    const obj = err as Record<string, unknown>;
    const msg = typeof obj.message === "string" ? obj.message : "";
    const code = obj.code !== undefined ? ` (código ${String(obj.code)})` : "";
    return (msg || "Error reportado por OpenRouter") + code;
  }
  return "Error reportado por OpenRouter";
}

function consumeSseLine(
  rawLine: string,
  state: {
    content: string;
    reasoning: string;
    finishReason: string | null;
    providerError?: string;
  }
) {
  const line = rawLine.trim();
  if (!line || line.startsWith(":")) return;
  const payload = line.startsWith("data:") ? line.slice(5).trim() : line;
  if (!payload || payload === "[DONE]") return;
  try {
    const parsed = JSON.parse(payload) as Record<string, unknown>;
    const providerErr = extractProviderError(parsed);
    if (providerErr) state.providerError = providerErr;
    const choices = Array.isArray(parsed.choices)
      ? (parsed.choices as Array<Record<string, unknown>>)
      : [];
    const choice = choices[0];
    if (!choice) return;
    const delta = (choice.delta ?? choice.message) as Record<string, unknown> | undefined;
    if (delta) {
      const c = extractTextField(delta.content);
      if (c) state.content += c;
      const r =
        extractTextField(delta.reasoning) ||
        extractTextField(delta.reasoning_content) ||
        extractReasoningDetails(delta.reasoning_details);
      if (r) state.reasoning += r;
    }
    if (typeof choice.finish_reason === "string") {
      state.finishReason = choice.finish_reason;
    }
  } catch {
    // Fragmento parcial ignorado
  }
}

async function readStreamOrJson(response: Response): Promise<RawCompletionResult> {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/event-stream") && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    const state = {
      content: "",
      reasoning: "",
      finishReason: null as string | null,
      providerError: undefined as string | undefined,
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) consumeSseLine(line, state);
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const line of buffer.split(/\r?\n/)) consumeSseLine(line, state);
    }
    return state;
  }

  const rawText = await response.text();
  try {
    const data = JSON.parse(rawText) as Record<string, unknown>;
    const providerErr = extractProviderError(data);
    const choices = Array.isArray(data.choices)
      ? (data.choices as Array<Record<string, unknown>>)
      : [];
    const choice = choices[0];
    const message = (choice?.message ?? {}) as Record<string, unknown>;
    return {
      content: extractTextField(message.content),
      reasoning:
        extractTextField(message.reasoning) ||
        extractTextField(message.reasoning_content) ||
        extractReasoningDetails(message.reasoning_details),
      finishReason:
        typeof choice?.finish_reason === "string" ? choice.finish_reason : null,
      providerError: providerErr,
    };
  } catch {
    return { content: rawText, reasoning: "", finishReason: null };
  }
}

function tryRepairAndParse(candidate: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // reparacion suave
  }

  let fixed = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < candidate.length; i++) {
    const ch = candidate[i];
    if (inString) {
      if (escaped) {
        fixed += ch;
        escaped = false;
      } else if (ch === "\\") {
        fixed += ch;
        escaped = true;
      } else if (ch === '"') {
        fixed += ch;
        inString = false;
      } else if (ch === "\n") {
        fixed += "\\n";
      } else if (ch === "\r") {
        // omitir CR
      } else if (ch === "\t") {
        fixed += " ";
      } else {
        fixed += ch;
      }
    } else {
      if (ch === '"') inString = true;
      fixed += ch;
    }
  }
  fixed = fixed.replace(/,\s*([}\]])/g, "$1");
  try {
    const parsed = JSON.parse(fixed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // sin exito
  }
  return null;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!cleaned) return null;
  const direct = tryRepairAndParse(cleaned);
  if (direct) return direct;

  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}" && depth > 0) {
      depth--;
      if (depth === 0 && start !== -1) {
        const parsed = tryRepairAndParse(cleaned.slice(start, i + 1));
        if (parsed) return parsed;
        start = -1;
      }
    }
  }
  return null;
}

async function callOpenRouterOnce(args: {
  apiKey: string;
  model: string;
  userPrompt: string;
  maxTokens: number;
  stream: boolean;
  disableReasoning: boolean;
}): Promise<{ ok: boolean; status: number; data?: RawCompletionResult; errorText?: string }> {
  const body: Record<string, unknown> = {
    model: args.model,
    temperature: 0.45,
    max_tokens: args.maxTokens,
    stream: args.stream,
    messages: [
      { role: "system", content: SYSTEM_PROMPT_NARRATOLOGIST_V18 },
      { role: "user", content: args.userPrompt },
    ],
  };
  if (args.disableReasoning) {
    body.reasoning = { enabled: false };
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${args.apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://escritor-de-novelas.vercel.app",
      "X-Title": "Escritor de novelas - Narratologo Manual v1.8",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    return {
      ok: false,
      status: response.status,
      errorText: `HTTP ${response.status}${errText ? `: ${errText.slice(0, 160)}` : ""}`,
    };
  }
  const data = await readStreamOrJson(response);
  return { ok: true, status: response.status, data };
}

export async function runNarratologistWithOpenRouterOrLocal(
  input: NarratologistInput,
  requestedModel: string
): Promise<NarratologistResponse> {
  const safeModel = ALLOWED_MODEL_IDS.has(requestedModel)
    ? requestedModel
    : AI_MODELS[0].id;
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!apiKey) {
    return runNarratologistLocally(
      input,
      safeModel,
      "OPENROUTER_API_KEY no está configurada en el servidor; se aplicó el motor local de Narratólogo + Manual v1.8."
    );
  }

  const userPrompt = buildUserPrompt(input);

  try {
    let attempt = await callOpenRouterOnce({
      apiKey,
      model: safeModel,
      userPrompt,
      maxTokens: 3200,
      stream: true,
      disableReasoning: true,
    });

    if (!attempt.ok && attempt.status === 400) {
      attempt = await callOpenRouterOnce({
        apiKey,
        model: safeModel,
        userPrompt,
        maxTokens: 4096,
        stream: false,
        disableReasoning: false,
      });
    }

    if (!attempt.ok || !attempt.data) {
      return runNarratologistLocally(
        input,
        safeModel,
        `OpenRouter no respondió con éxito (${attempt.errorText ?? "error desconocido"}). Se aplicó el motor local.`
      );
    }

    if (attempt.data.providerError && !attempt.data.content.trim()) {
      return runNarratologistLocally(
        input,
        safeModel,
        `OpenRouter devolvió un aviso del proveedor (${attempt.data.providerError}). Se aplicó el motor local.`
      );
    }

    let parsed =
      extractJsonObject(attempt.data.content) ??
      extractJsonObject(attempt.data.reasoning);

    if (!parsed) {
      const retry = await callOpenRouterOnce({
        apiKey,
        model: safeModel,
        userPrompt: `${userPrompt}\n\nIMPORTANTE: Devuelve exclusivamente un objeto JSON válido con las claves frameworkUsed, diagnosis, generatedTitle, generatedProse, structuralNotes y narrativeDebtsUpdate.`,
        maxTokens: 4096,
        stream: false,
        disableReasoning: true,
      });
      if (retry.ok && retry.data) {
        parsed =
          extractJsonObject(retry.data.content) ??
          extractJsonObject(retry.data.reasoning);
      }
    }

    if (!parsed) {
      // Rescate en prosa si el modelo devolvió texto útil sin JSON
      const rawProse = attempt.data.content
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .trim();
      if (rawProse.length >= 60) {
        const isWritingTask =
          input.task === "write_chapter" ||
          input.task === "write_scene" ||
          input.task === "continue_chapter" ||
          input.task === "rewrite_sjuzhet";
        return {
          source: "openrouter",
          model: safeModel,
          task: input.task,
          frameworkUsed:
            THEORETICAL_FRAMEWORKS.find((f) => f.id === input.framework)?.label ??
            "Narratología estructural",
          diagnosis: isWritingTask
            ? "Prosa generada por OpenRouter bajo las directrices del Narratólogo y el Manual v1.8."
            : rawProse,
          generatedProse: isWritingTask ? rawProse : undefined,
          structuralNotes: [
            "Respuesta rescatada en texto directo desde OpenRouter; revisa la auditoría local del Manual v1.8 antes de insertar.",
          ],
          narrativeDebtsUpdate: [],
          styleAudit: auditProseWithManualV18(isWritingTask ? rawProse : input.activeChapter?.content || ""),
        };
      }

      return runNarratologistLocally(
        input,
        safeModel,
        "El modelo no devolvió contenido narratológico interpretable. Se aplicó el motor local."
      );
    }

    const generatedProse =
      typeof parsed.generatedProse === "string" && parsed.generatedProse.trim()
        ? parsed.generatedProse.trim()
        : undefined;

    const generatedTitle =
      typeof parsed.generatedTitle === "string" && parsed.generatedTitle.trim()
        ? parsed.generatedTitle.trim()
        : undefined;

    const structuralNotes = Array.isArray(parsed.structuralNotes)
      ? parsed.structuralNotes.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : [];

    const narrativeDebtsUpdate = Array.isArray(parsed.narrativeDebtsUpdate)
      ? parsed.narrativeDebtsUpdate.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : [];

    const updatedStructural =
      parsed.updatedStructural && typeof parsed.updatedStructural === "object"
        ? (parsed.updatedStructural as Partial<StructuralAnalysis>)
        : undefined;

    const suggestedCharacter =
      parsed.suggestedCharacter && typeof parsed.suggestedCharacter === "object"
        ? (parsed.suggestedCharacter as Partial<CharacterArc>)
        : undefined;

    const auditTarget = generatedProse ?? input.activeChapter?.content ?? "";

    return {
      source: "openrouter",
      model: safeModel,
      task: input.task,
      frameworkUsed:
        typeof parsed.frameworkUsed === "string" && parsed.frameworkUsed.trim()
          ? parsed.frameworkUsed.trim()
          : THEORETICAL_FRAMEWORKS.find((f) => f.id === input.framework)?.label ??
            "Narratología estructural",
      diagnosis:
        typeof parsed.diagnosis === "string" && parsed.diagnosis.trim()
          ? parsed.diagnosis.trim()
          : "Análisis narratológico completado conforme al Manual v1.8.",
      generatedTitle,
      generatedProse,
      structuralNotes,
      narrativeDebtsUpdate,
      styleAudit: auditProseWithManualV18(auditTarget),
      updatedStructural,
      suggestedCharacter,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error de red con OpenRouter";
    return runNarratologistLocally(
      input,
      safeModel,
      `Error al conectar con OpenRouter (${msg}). Se aplicó el motor local.`
    );
  }
}
