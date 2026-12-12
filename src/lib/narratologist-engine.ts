import {
  THEORETICAL_FRAMEWORKS,
  type ChapterItem,
  type NarrativeVoice,
  type NarratologistResponse,
  type NarratologistTask,
  type StoryBible,
  type StyleAuditFinding,
  type TheoreticalFrameworkId,
} from "@/types/editorial";

interface AuditRule {
  regex: RegExp;
  category: string;
  section: string;
  explanation: string;
  suggestion: string;
}

const MANUAL_V18_AUDIT_RULES: AuditRule[] = [
  {
    regex:
      /\b(desgarrador|desgarradora|sobrecogedor|sobrecogedora|conmovedor|conmovedora|infinit(o|a)|inmens(o|a))\b/gi,
    category: "Adjetivo que nombra la emoción (E-13)",
    section: "Cap. 14.4 / E-13",
    explanation:
      "La regla E-13 prohíbe adjetivos que nombran o encarecen la emoción: sustituyen el hecho por su etiqueta.",
    suggestion: "Sustituir por un hecho verificable o un gesto",
  },
  {
    regex:
      /\b(tristemente|dolorosamente|amargamente|silenciosamente|lamentablemente|profundamente|absolutamente|increíblemente)\b/gi,
    category: "Adverbio emocional o intensificador (E-14)",
    section: "Cap. 14.4–14.5 / E-14",
    explanation:
      "Los adverbios que explican el sentimiento delatan compasión del narrador (E-8, E-14) y enfrían la escena.",
    suggestion: "Suprimir el adverbio y mostrar el cuerpo o la acción",
  },
  {
    regex:
      /\b(no pudo evitar|sin poder contenerse|no pudo contener las lágrimas|se le escapó una lágrima|rompió en sollozos|se le partió el alma)\b/gi,
    category: "Lágrima pedida (E-15)",
    section: "Cap. 14.3 / E-15",
    explanation:
      "Cuando el personaje llora en la página, el lector deja de tener motivos para llorar (Cap. 12.2).",
    suggestion: "Reemplazar por una acción menor con las manos (E-23)",
  },
  {
    regex:
      /\b(y así comprendió que|fue entonces cuando|desde entonces supo que|al final lo único que importa|en definitiva|al final del día|lo cierto es que)\b/gi,
    category: "Subrayado, moraleja o muletilla de cierre",
    section: "Cap. 3.3 y 14.6",
    explanation:
      "El final de una escena emotiva no explica nada: deja un gesto, un objeto o una frase breve (Cap. 13.12).",
    suggestion: "Cortar la explicación y terminar en el hecho",
  },
  {
    regex: /\bhonest(idad|o|a|os|as)\b/gi,
    category: "Preferencia léxica de autor",
    section: "Cap. 3.3",
    explanation:
      "Para la rectitud en el obrar y el decir, este manual prefiere «honradez» y «honrado».",
    suggestion: "honradez / honrado",
  },
  {
    regex: /\b(a nivel de|en base a|de cara a|en lo que respecta a|a mi juicio|en mi humilde opinión)\b/gi,
    category: "Expresión descartada en la voz",
    section: "Cap. 3.2–3.3",
    explanation:
      "Fórmula burocrática o evitada en el Manual v1.8. Prefiere sustantivos y verbos concretos.",
    suggestion: "Reemplazar por giro directo y concreto",
  },
  {
    regex: /\bsu\s+(mano|cabeza|bolsillo|rostro|cara|espalda|pecho|garganta|hombro|brazo)\b/gi,
    category: "Posesivo redundante",
    section: "Cap. 5",
    explanation:
      "Cuando el poseedor es evidente, en español basta el artículo determinado («la mano», no «su mano»).",
    suggestion: "Cambiar «su» por «el» o «la»",
  },
  {
    regex: /\b(musitó|espetó|inquirió|farfulló|bramó|exclamó|sentenció)\b/gi,
    category: "Verbo de habla teatral",
    section: "Cap. 5 y 7",
    explanation:
      "Los verbos de habla efectistas recargan el diálogo. Prefiere «dijo», «preguntó» o un gesto físico.",
    suggestion: "dijo / preguntó",
  },
  {
    regex: /\bcon esa\s+[a-záéíóúñ]+/gi,
    category: "Tic personal: comparación con «esa»",
    section: "Cap. 18.1",
    explanation:
      "Conviene no pasar de dos construcciones con «esa» por libro (Cap. 18.1).",
    suggestion: "Mostrar el rasgo directamente en la escena",
  },
  {
    regex: /\b(se\s+)?sinti[oó]\b/gi,
    category: "Verbo «sentir» nombrando emoción",
    section: "Cap. 18.2",
    explanation:
      "Verifica que «sintió» no nombre ni resuma una emoción que el cuerpo puede mostrar (Cap. 18.2).",
    suggestion: "Sustituir por gesto físico o reacción concreta",
  },
  {
    regex: /\btodavía no sabía\b/gi,
    category: "Aviso del futuro",
    section: "Cap. 18.3 / E-9",
    explanation:
      "Los avisos anticipatorios se anulan si se repiten; deja como máximo uno por libro.",
    suggestion: "Contar el hecho sin anunciar el futuro",
  },
  {
    regex: /\b(sólo|guión|éste|ése|aquél)\b/g,
    category: "Tilde obsoleta (RAE 2010)",
    section: "Cap. 6.2",
    explanation:
      "La norma panhispánica vigente escribe sin tilde «solo», «guion» y los pronombres demostrativos.",
    suggestion: "Retirar la tilde",
  },
  {
    regex: /"[^"\n]{2,120}"/g,
    category: "Comillas inglesas en primer nivel",
    section: "Cap. 7.1",
    explanation:
      "En textos nuevos de esta voz se emplean comillas angulares («») como primer nivel.",
    suggestion: "Sustituir por comillas angulares «»",
  },
  {
    regex: /(?:^|\n)-\s*[A-ZÁÉÍÓÚÑ¿¡]/g,
    category: "Guion corto en apertura de diálogo",
    section: "Cap. 7.1",
    explanation:
      "Los diálogos se abren siempre con raya larga («—») pegada a la primera palabra.",
    suggestion: "Usar raya larga «—» sin espacio tras la apertura",
  },
  {
    regex: /(?:\\.\\.\\.|…)/g,
    category: "Puntos suspensivos (E-17)",
    section: "Cap. 14.11 / E-17",
    explanation:
      "Evita los puntos suspensivos para pedir emoción en el hueco; usa punto o punto y aparte.",
    suggestion: "Sustituir por punto seguido o punto y aparte",
  },
  {
    regex: /\bcipotes?\b/gi,
    category: "Léxico regional con riesgo (G-7)",
    section: "Cap. 4.2–4.3 / G-7",
    explanation:
      "El diccionario registra «cipote» primero como voz malsonante; evítala en prosa pública.",
    suggestion: "patojo / muchacho",
  },
];

export function auditProseWithManualV18(text: string): StyleAuditFinding[] {
  const findings: StyleAuditFinding[] = [];
  if (!text.trim()) return findings;

  for (const rule of MANUAL_V18_AUDIT_RULES) {
    const matches = Array.from(text.matchAll(rule.regex));
    for (const m of matches.slice(0, 3)) {
      findings.push({
        category: rule.category,
        section: rule.section,
        excerpt: m[0].trim(),
        explanation: rule.explanation,
        suggestion: rule.suggestion,
      });
    }
  }
  return findings.slice(0, 12);
}

export interface NarratologistInput {
  task: NarratologistTask;
  framework: TheoreticalFrameworkId;
  voice: NarrativeVoice;
  settingGuatemala: boolean;
  novelTitle: string;
  premise: string;
  controllingIdea: string;
  structureModel: string;
  chapters: ChapterItem[];
  activeChapter: ChapterItem | null;
  storyBible: StoryBible;
  instruction: string;
  targetCharacterName?: string;
}

export function runNarratologistLocally(
  input: NarratologistInput,
  model: string,
  fallbackReason?: string
): NarratologistResponse {
  const fw =
    THEORETICAL_FRAMEWORKS.find((f) => f.id === input.framework) ??
    THEORETICAL_FRAMEWORKS[0];
  const protagonist = input.storyBible.characters[0]?.name || "El protagonista";
  const secondChar = input.storyBible.characters[1]?.name || "su interlocutor";
  const witnessObj =
    input.storyBible.witnessObjects[0] || "el cuaderno cerrado sobre la mesa";
  const openDebts = input.storyBible.debts.filter((d) => d.status === "open");
  const activeText = input.activeChapter?.content || "";
  const styleAudit = auditProseWithManualV18(activeText);

  const isFirstPerson = input.voice === "primera_contenida";
  const guateDetail = input.settingGuatemala
    ? "Desde el corredor llegaba el olor a tierra mojada y el ruido lejano de un bus subiendo la calzada."
    : "Desde la ventana llegaba el ruido parejo del tráfico y el golpe seco de una puerta en el piso de abajo.";

  if (input.task === "analyze_structure") {
    const openDebtText =
      openDebts.length > 0
        ? openDebts.map((d) => `${d.promise} (plantada en ${d.plantedIn})`).join("; ")
        : "No hay deudas narrativas abiertas todavía; conviene plantar al menos una pregunta hermenéutica (Barthes) o un objeto testigo (Cap. 13.7).";

    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: fw.label,
      diagnosis: `Diagnóstico estructural según ${fw.label}: la novela cuenta con ${input.chapters.length} capítulo(s) y ${openDebts.length} deuda(s) narrativa(s) abierta(s). El problema clave a vigilar reside en el sjuzhet (el orden y la dosificación de la información), no solo en la fabula: asegúrate de que cada capítulo desplace la carga de valor (McKee) y cobre o complique una promesa previa.`,
      structuralNotes: [
        `Marco aplicado (${fw.short}): ${fw.focus}`,
        `Deudas narrativas activas (arma de Chéjov): ${openDebtText}`,
        `Auditoría de estilo v1.8 sobre el capítulo activo: ${styleAudit.length} hallazgo(s) detectado(s).`,
        "Comprueba la asimetría de información (Genette): qué sabe el lector antes que el personaje para sostener angustia, o qué ignora para provocar anagnórisis.",
      ],
      narrativeDebtsUpdate: openDebts.map((d) => `Pendiente: ${d.promise}`),
      styleAudit,
    };
  }

  if (input.task === "evaluate_character") {
    const charName =
      input.targetCharacterName?.trim() ||
      input.storyBible.characters[0]?.name ||
      "Protagonista";
    const existing = input.storyBible.characters.find(
      (c) => c.name.toLowerCase() === charName.toLowerCase()
    );

    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: fw.label,
      diagnosis: `Evaluación del arco de ${charName} bajo ${fw.label} y el argumento moral de Truby: la tensión dramática solo cobra peso cuando el deseo externo (Want) entra en colisión directa con la necesidad interna (Need) y obliga a confrontar la mentira creída en la noche oscura del alma.`,
      structuralNotes: [
        `Deseo vs. necesidad: ${existing ? `${existing.want} ↔ ${existing.need}` : "Define una meta externa concreta y una carencia moral que la contradiga."}`,
        `Mentira creída (Vogler / Truby): ${existing?.lieBelieved || "Formula la creencia falsa que gobierna sus decisiones al inicio del relato."}`,
        "Regla E-8 y E-11 del Manual v1.8: no defiendas al personaje ni lo vuelvas víctima sin sombra; su defecto es lo que hace que el lector se reconozca.",
      ],
      narrativeDebtsUpdate: [
        `Verificar que la herida previa de ${charName} se manifieste en acciones concretas, no en explicaciones del narrador.`,
      ],
      styleAudit,
    };
  }

  if (input.task === "consult") {
    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: fw.label,
      diagnosis: `Consulta respondida desde ${fw.label} y el Manual v1.8: ante «${input.instruction || "la situación actual del manuscrito"}», conviene distinguir primero si la fricción está en la fabula (lo que ocurre) o en el sjuzhet (el orden, la focalización y la duración escénica según Genette).`,
      structuralNotes: [
        `Aplicación de ${fw.short}: convierte cualquier explicación abstracta en un giro de expectativa (McKee) o en un enigma del código hermenéutico (Barthes).`,
        "Aplica la regla de oro del Manual v1.8 (Cap. 12): la emoción se administra, no se pide. Corta la escena una línea antes del clímax (E-20).",
        `Deudas narrativas vigentes: ${openDebts.length > 0 ? openDebts[0].promise : "Planta un objeto testigo concreto (E-2) que reaparezca en tres momentos."}`,
      ],
      narrativeDebtsUpdate: openDebts.map((d) => d.promise),
      styleAudit,
    };
  }

  // Writing tasks: write_chapter, write_scene, continue_chapter, rewrite_sjuzhet
  const nextNum = input.chapters.length + 1;
  const promptGoal = input.instruction.trim();
  const speechLine = input.settingGuatemala
    ? `—No dejés eso sobre la mesa —dijo ${secondChar} sin levantar la vista—. Si alguien pregunta, nadie abrió nada hoy.`
    : `—No dejes eso sobre la mesa —dijo ${secondChar} sin levantar la vista—. Si alguien pregunta, nadie abrió nada hoy.`;

  const generatedProse = isFirstPerson
    ? [
        `${guateDetail} Puse ${witnessObj} junto a la taza fría y conté despacio las monedas que quedaban en el bolsillo del pantalón.${promptGoal ? ` ${promptGoal.replace(/\.$/, "")}.` : ""}`,
        speechLine,
        `No respondí. Cerré el cajón con la rodilla, apagué la luz del fondo y dejé la llave junto al marco de la puerta.`,
      ].join("\n\n")
    : [
        `${guateDetail} ${protagonist} apoyó ${witnessObj} sobre la madera seca y repasó con el pulgar la esquina doblada de la hoja.${promptGoal ? ` ${promptGoal.replace(/\.$/, "")}.` : ""}`,
        speechLine,
        `${protagonist} no contestó. Guardó el papel sin doblarlo del todo, corrió la silla hacia atrás y salió al patio antes de que terminara de escampar.`,
      ].join("\n\n");

  const generatedTitle =
    input.task === "write_chapter"
      ? `Capítulo ${nextNum}. ${promptGoal ? promptGoal.slice(0, 48).replace(/\.$/, "") : "La cuenta pendiente"}`
      : undefined;

  return {
    source: "local",
    model,
    fallbackReason,
    task: input.task,
    frameworkUsed: fw.label,
    diagnosis: `Borrador generado localmente bajo ${fw.label} y el Manual v1.8: escena en focalización contenida (Genette), con objeto concreto en manos del personaje (E-2, E-23), diálogo con raya larga sin verbos teatrales y corte seco antes de explicar la emoción (E-20, Cap. 13.12).`,
    generatedTitle,
    generatedProse,
    structuralNotes: [
      `Estructura (${fw.short}): la escena desplaza la tensión mediante acción observable y subtexto (código proairético y hermenéutico de Barthes).`,
      `Reglas v1.8 aplicadas: cero adjetivos emocionales (E-13), acción con las manos (E-23) y cierre sin moraleja (Cap. 13.12).`,
    ],
    narrativeDebtsUpdate:
      openDebts.length > 0
        ? [`Recuerda avanzar o cobrar: ${openDebts[0].promise}`]
        : ["Planta una consecuencia física de esta escena en el siguiente capítulo."],
    styleAudit: auditProseWithManualV18(generatedProse),
  };
}
