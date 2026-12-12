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

const MANUAL_V19_AUDIT_RULES: AuditRule[] = [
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
      "Fórmula burocrática o evitada en el Manual v1.9. Prefiere sustantivos y verbos concretos.",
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

  for (const rule of MANUAL_V19_AUDIT_RULES) {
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
  authorInterests?: string;
  genre?: string;
}

export const auditProseWithManualV19 = auditProseWithManualV18;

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

  if (input.task === "suggest_themes") {
    const genreLabel = (input.genre || "Novela literaria").trim();
    const gLower = genreLabel.toLowerCase();

    const genreSets: Record<string, typeof defaultThemes> = {};
    const defaultThemes = [
      {
        id: "trama_1",
        title: "La última prueba de galera",
        theme: `${genreLabel} · Memoria, oficio del lenguaje y fidelidad frente al silencio`,
        premise:
          "Un tipógrafo retirado en La Antigua recibe el encargo de componer en plomo un folleto póstumo que contradice la versión oficial sobre la desaparición de su hermano hace treinta años.",
        controllingIdea:
          "La honradez con las palabras exige aceptar el costo real de nombrar lo que una familia prefirió callar (McKee).",
        lossMap:
          "El protagonista pierde la paz doméstica comprada con treinta años de silencio; su sobrina pierde la imagen intacta del padre.",
        witnessObject:
          "Un componedor de bronce con tres tipos de plomo gastados que ya no marcan bien la letra «r».",
        framework: "Todorov (Ruptura del equilibrio) + Vargas Llosa (Dato escondido, Cap. 20.3)",
        manualBacking:
          "Cap. 2.1 (mapa de la pérdida), Cap. 3.3 («honradez»), Cap. 13.7 (objeto testigo) y Cap. 20.1 (Delibes: exactitud del oficio).",
        whyItFitsAuthor:
          "Cruza tu cercanía con la edición, el idioma y Guatemala con las convenciones de tensión del género elegido.",
      },
      {
        id: "trama_2",
        title: "El corrector invisible",
        theme: `${genreLabel} · Verdad, tecnología y responsabilidad personal`,
        premise:
          "Un profesor de filosofía en la ciudad de Guatemala descubre que el sistema digital adoptado por su institución altera silenciosamente las citas de un archivo histórico decisivo.",
        controllingIdea:
          "Delegar el juicio moral en una comodidad técnica destruye la responsabilidad cuando más hace falta (Egri / Truby).",
        lossMap:
          "El profesor arriesga su cátedra y una amistad de veinte años; una alumna arriesga su futuro académico.",
        witnessObject:
          "Un ejemplar subrayado a lápiz con notas al margen en tinta verde que desmiente la copia digital.",
        framework: "Truby (Argumento moral) + Borges (Ficción con rigor de documento, Cap. 20.6)",
        manualBacking:
          "Cap. 9 (disciplina de fuentes: «la firma es uno»), Cap. 12 (contención) y Cap. 20.6–20.7 (Borges y Pérez-Reverte).",
        whyItFitsAuthor:
          "Integra tu experiencia en filosofía, academia y ética de la IA en una trama sobria y verosímil.",
      },
      {
        id: "trama_3",
        title: "Los linderos del agua",
        theme: `${genreLabel} · Herencia, justicia práctica y reconciliación sin sentimentalismo`,
        premise:
          "Dos hermanos que llevan diez años sin hablarse deben medir juntos, durante una semana de lluvia en Sacatepéquez, la finca heredada para decidir qué parte venden y cuál conservan.",
        controllingIdea:
          "La justicia en lo pequeño solo es posible cuando se renuncia a tener la última palabra sobre el agravio antiguo (McKee).",
        lossMap:
          "Ambos pierden la comodidad del rencor ordenado; el hermano mayor pierde el control sobre el relato familiar.",
        witnessObject:
          "Una cinta métrica de tela engrasada y el plano en papel mantequilla dejado por el padre.",
        framework: "Kishōtenketsu + Genette (Focalización interna estrecha)",
        manualBacking:
          "Cap. 12.1–12.4 (contención y corte antes del clímax), E-23 (algo en las manos) y Cap. 4 / G-9 (voseo con tildes en diálogo).",
        whyItFitsAuthor:
          "Despliega tu oído para el diálogo guatemalteco natural y los dilemas éticos encarnados en acciones mínimas.",
      },
    ];

    genreSets.historica = [
      {
        id: "hist_1",
        title: "El impresor de la calle del Arco",
        theme: "Novela histórica · Imprenta, censura y conciencia en la Santiago de los Caballeros del siglo XVIII",
        premise:
          "En los meses previos a los terremotos de Santa Marta (1773), un oficial de imprenta en Santiago de Guatemala recibe un pliego anónimo que compromete al oidor de la Audiencia y debe decidir si lo tira en secreto o lo destruye.",
        controllingIdea:
          "La verdad impresa sobrevive al derrumbe de los muros solo cuando alguien paga el precio de firmarla o imprimirla (McKee).",
        lossMap:
          "El impresor arriesga el taller heredado y la seguridad de su hija; la ciudad entera pierde su trazado.",
        witnessObject:
          "Una caja de tipos móviles de plomo envuelta en tela encerada para salvarla de la humedad.",
        framework: "Todorov + Pérez-Reverte (Documentación invisible en acción, Cap. 20.7)",
        manualBacking:
          "Cap. 2.1 (mapa de la pérdida), Cap. 13.1 (detalle concreto de época), Cap. 20.1 (Delibes: precisión del oficio) y Cap. 20.7 (Pérez-Reverte).",
        whyItFitsAuthor:
          "Une tu conocimiento del humanismo hispano, la edición y la historia de La Antigua en una trama de alto pulso.",
      },
      {
        id: "hist_2",
        title: "Cartas desde el claustro roto",
        theme: "Novela histórica · Universidad, ideas ilustradas y lealtad en la transición independentista",
        premise:
          "Un catedrático de filosofía de la Universidad de San Carlos en 1820 descubre que dos de sus mejores discípulos militan en bandos irreconciliables y que una carta suya servirá de prueba para encarcelar a uno de ellos.",
        controllingIdea:
          "Enseñar a pensar con libertad obliga a aceptar que los discípulos elijan caminos que hieren al maestro (Egri).",
        lossMap:
          "El catedrático pierde la ilusión de la neutralidad académica y el afecto de uno de sus alumnos.",
        witnessObject:
          "Un cuaderno de disputaciones en latín con márgenes anotados en español apresurado.",
        framework: "Truby (Argumento moral) + Genette (Focalización interna)",
        manualBacking:
          "Cap. 3.3 («honradez»), Cap. 12 (contención sin discursos edificantes) y Cap. 19.1 (Cervantes: renuncia sobria).",
        whyItFitsAuthor:
          "Conecta directamente con tu vida universitaria, la historia de las ideas y el humanismo hispánico.",
      },
      {
        id: "hist_3",
        title: "El camino de los arrieros de noviembre",
        theme: "Novela histórica · Frontera, memoria cívica y supervivencia en la Guatemala decimonónica",
        premise:
          "Un escribano de provincia debe trasladar a lomo de mula, desde Quetzaltenango hasta la capital en 1871, los libros de registro de tierras de tres pueblos antes de que una columna armada los incaute.",
        controllingIdea:
          "Sin memoria escrita de lo que pertenece a cada uno, la fuerza sustituye a la justicia (McKee).",
        lossMap:
          "El escribano arriesga su vida y la confianza de su familia; tres comunidades arriesgan perder su historia legal.",
        witnessObject:
          "Un libro foliado con pastas de badana mojada por la lluvia de la sierra.",
        framework: "Vogler / Campbell (Viaje con pruebas) + Delibes (Exactitud léxica, Cap. 20.1)",
        manualBacking:
          "Cap. 4 (G-1–G-10 en redonda), E-23 (algo concreto en las manos) y Cap. 13.5 (ritmo de frase corta tras larga).",
        whyItFitsAuthor:
          "Combina rigor histórico guatemalteco, léxico preciso y tensión física sostenida.",
      },
    ];

    genreSets.aventuras = [
      {
        id: "av_1",
        title: "El mapa de la laguna ciega",
        theme: "Novela de aventuras · Expedición, cartografía antigua y lealtad en Petén",
        premise:
          "Un bibliófilo guatemalteco y una topógrafa se internan en la selva del norte siguiendo un derrotero colonial incompleto para recuperar un archivo extraviado antes de que una cuadrilla saqueadora llegue al sitio.",
        controllingIdea:
          "El valor real no consiste en vencer a la selva, sino en no traicionar al compañero cuando escasean el agua y la salida (McKee).",
        lossMap:
          "Pierden el equipo y la certeza del mapa; el protagonista pierde su comodidad libresca.",
        witnessObject:
          "Una brújula de latón con el cristal rayado y una copia plegada de un croquis de 1790.",
        framework: "Vogler / Campbell (Viaje del héroe) + Pérez-Reverte (Pulso de escena, Cap. 20.7)",
        manualBacking:
          "E-23 (acción física concreta), Cap. 13.1 (detalle sensorial verificable) y Cap. 20.7 (documentación invisible).",
        whyItFitsAuthor:
          "Cruza libros antiguos, geografía centroamericana y aventura clásica con código moral sobrio.",
      },
      {
        id: "av_2",
        title: "Barlovento en el golfo",
        theme: "Novela de aventuras · Travesía marítima, contrabando y código de honor en el Caribe centroamericano",
        premise:
          "Un mecánico naval de Puerto Barrios acepta pilotar un viejo carguero costero hasta Belice para saldar una deuda ajena, pero a mitad de la tormenta descubre qué viaja realmente en la bodega.",
        controllingIdea:
          "Cumplir la palabra dada solo honra al hombre cuando sabe distinguir entre lealtad y complicidad (Truby).",
        lossMap:
          "Arriesga su embarcación y su libertad; el dueño del cargamento pierde el control de la travesía.",
        witnessObject:
          "Una llave inglesa marcada con iniciales y una carta náutica plastificada con dobleces blancos.",
        framework: "Todorov + Vargas Llosa (Dato escondido, Cap. 20.3)",
        manualBacking:
          "Cap. 12.4 (corte antes del clímax), Cap. 13.4 (el cuerpo antes que el adjetivo) y Cap. 20.7 (diálogo cortante).",
        whyItFitsAuthor:
          "Respeta la tradición clásica de la novela de aventuras con economía verbal y tensión moral.",
      },
      {
        id: "av_3",
        title: "La ruta de los volcanes cerrados",
        theme: "Novela de aventuras · Rescate en montaña, oficio y amistad puesta a prueba",
        premise:
          "Tras una erupción inesperada en el altiplano, un guía retirado y un periodista extranjero deben cruzar pasos clausurados para sacar a tres maestros atrapados en una aldea incomunicada.",
        controllingIdea:
          "En la intemperie se cae toda retórica: solo queda lo que uno sabe hacer con las manos y por quién vuelve atrás (McKee).",
        lossMap:
          "El guía pierde la jubilación tranquila; el periodista pierde su distancia de observador.",
        witnessObject:
          "Una linterna de dinamo y un pañuelo de algodón gris de ceniza.",
        framework: "Propp (Funciones de prueba y auxilio) + Cap. 12–13 Manual v1.9",
        manualBacking:
          "Cap. 4 (español de Guatemala en redonda), E-22 (mundo indiferente) y E-13 (cero adjetivos grandilocuentes).",
        whyItFitsAuthor:
          "Pone en acción la sobriedad del oficio y el paisaje guatemalteco sin sentimentalismo.",
      },
    ];

    genreSets.romantica = [
      {
        id: "rom_1",
        title: "Los jueves de la librería vieja",
        theme: "Novela romántica · Amor maduro, libros compartidos y segunda oportunidad sin melodrama",
        premise:
          "Un editor viudo de La Antigua y una restauradora de papel que llega por seis meses para catalogar una biblioteca privada descubren que ambos evitan quedarse en ningún lugar por miedo a volver a perder.",
        controllingIdea:
          "Querer de verdad exige aceptar que la otra persona puede marcharse y, aun así, abrir la puerta (McKee).",
        lossMap:
          "Ambos pierden la armadura de una vida ordenada y sin sobresaltos.",
        witnessObject:
          "Un marcador de cuero con una cita tachada a lápiz que pasa de un libro a otro.",
        framework: "Kishōtenketsu + Genette (Focalización alterna contenida)",
        manualBacking:
          "Cap. 12.1 (intensidad inversamente proporcional a las palabras que la nombran), E-15 (cero lágrimas pedidas) y Cap. 13.3 (lo que no se dice).",
        whyItFitsAuthor:
          "Una historia de amor adulta, culta y contenida donde el afecto se muestra en gestos mínimos y libros, jamás en cursilería.",
      },
      {
        id: "rom_2",
        title: "Una casa con dos llaves",
        theme: "Novela romántica · Reencuentro, malentendido antiguo y perdón práctico",
        premise:
          "Diez años después de romper un compromiso sin explicaciones, un arquitecto y una música coinciden en la restauración de un teatro provincial y descubren el dato que ambos desconocían aquella noche.",
        controllingIdea:
          "El amor no se reconstruye repitiendo promesas, sino corrigiendo con hechos el silencio que lo rompió (Egri).",
        lossMap:
          "Cada uno pierde la versión cómoda de su propio orgullo.",
        witnessObject:
          "Un diapasón de acero guardado en un estuche gastado.",
        framework: "Vargas Llosa (Dato escondido y vasos comunicantes, Cap. 20.3)",
        manualBacking:
          "Cap. 13.7 (objeto testigo), Cap. 13.11 (humor como contrapeso) y Cap. 13.12 (final que no explica).",
        whyItFitsAuthor:
          "Combina elegancia sentimental, diálogo inteligente y arquitectura narrativa precisa.",
      },
      {
        id: "rom_3",
        title: "El cuaderno de traducción",
        theme: "Novela romántica · Correspondencia, idioma y cercanía a través de la distancia",
        premise:
          "Un filólogo guatemalteco y una traductora española intercambian notas al margen sobre una novela olvidada del siglo XIX; al encontrarse por fin en un congreso, descubren que la voz escrita ocultaba una decisión difícil.",
        controllingIdea:
          "Las palabras acercan, pero solo la presencia real pone a prueba lo que se prometió por escrito (McKee).",
        lossMap:
          "Pierden la perfección segura de la distancia epistolar.",
        witnessObject:
          "Un ejemplar desencuadernado con anotaciones en dos tintas distintas.",
        framework: "Barthes (Código hermenéutico y sémico) + Cap. 19.7 / 20.6",
        manualBacking:
          "Cap. 6–7 (norma panhispánica y diálogo sobrio), Cap. 13.2 (contención) y Cap. 18.2 (evitar el verbo «sentir»).",
        whyItFitsAuthor:
          "Dialoga directamente con tu mundo filológico, el vínculo hispánico y el amor por la lengua.",
      },
    ];

    genreSets.thriller = [
      {
        id: "thr_1",
        title: "La firma que nadie recuerda",
        theme: "Thriller · Suplantación digital, ética y conspiración institucional",
        premise:
          "Un académico y consultor en Guatemala descubre que su firma digital aparece en el dictamen técnico que autorizó una licitación millonaria; tiene setenta y dos horas para probar la falsificación antes de que lo imputen.",
        controllingIdea:
          "Cuando la verdad depende de rastros digitales manipulables, la única defensa es la red de testigos reales (McKee).",
        lossMap:
          "El protagonista arriesga su nombre, su libertad y la tranquilidad de su familia.",
        witnessObject:
          "Un recibo impreso en papel térmico cuya hora desmiente el registro electrónico.",
        framework: "Barthes (Código hermenéutico) + Vargas Llosa (Dato escondido, Cap. 20.3)",
        manualBacking:
          "Cap. 9 («la firma es uno»), Cap. 19.5 (Bécquer: dilación con detalles ciertos) y Cap. 20.7 (Pérez-Reverte: ritmo visual y diálogo cortante).",
        whyItFitsAuthor:
          "Combina tu interés por la tecnología, la honradez y el rigor documental en un thriller de reloj en marcha.",
      },
      {
        id: "thr_2",
        title: "El tercer expediente",
        theme: "Thriller · Archivo secreto, chantaje y memoria política",
        premise:
          "Al catalogar la biblioteca de un juez recién fallecido, una archivista encuentra una carpeta sin índice con tres nombres vivos; esa misma tarde alguien entra a su casa buscando exactamente esas hojas.",
        controllingIdea:
          "Ocultar un crimen antiguo para proteger la paz presente solo garantiza que vuelva a cobrarse intereses (Truby).",
        lossMap:
          "La archivista pierde su anonimato y la confianza en su propio jefe.",
        witnessObject:
          "Una carpeta manila con un sello seco invertido en la esquina inferior.",
        framework: "Todorov (Ruptura violenta) + Sábato (Tensión claustrofóbica, Cap. 20.5)",
        manualBacking:
          "Cap. 12.4 (corte antes del clímax), Cap. 13.5 (frase corta que detiene el pulso) y E-13 (cero adjetivos sensacionalistas).",
        whyItFitsAuthor:
          "Mantiene la tensión de thriller con prosa limpia, inteligencia y escenario guatemalteco creíble.",
      },
      {
        id: "thr_3",
        title: "Silencio en la redacción",
        theme: "Thriller · Periodismo, desinformación algorítmica y testigo en peligro",
        premise:
          "Un columnista recibe pruebas de que una granja de modelos de IA está fabricando escándalos falsos para tumbar jueces; cuando su fuente desaparece, descubre que el siguiente perfil fabricado es el suyo.",
        controllingIdea:
          "La mentira industrial solo vence cuando logra que los hombres honrados callen por miedo al escándalo (Egri).",
        lossMap:
          "El columnista arriesga su reputación pública y la seguridad de su fuente.",
        witnessObject:
          "Una memoria USB metida dentro de un estuche de anteojos.",
        framework: "McKee (Escalación de riesgo) + Borges (Precisión documental, Cap. 20.6)",
        manualBacking:
          "Cap. 13.4 (cuerpo antes que adjetivo), E-20 (cortar en alto) y Cap. 20.7 (diálogo con subtexto).",
        whyItFitsAuthor:
          "Aprovecha tu mirada crítica sobre la IA y el periodismo de opinión en una trama de ritmo implacable.",
      },
    ];

    const chosenThemes = gLower.includes("hist")
      ? genreSets.historica
      : gLower.includes("avent")
        ? genreSets.aventuras
        : gLower.includes("rom")
          ? genreSets.romantica
          : gLower.includes("thrill") || gLower.includes("poli") || gLower.includes("negra")
            ? genreSets.thriller
            : defaultThemes;

    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: `Género: ${genreLabel} · McKee / Egri + Manual v1.9`,
      diagnosis: `Tres temas y títulos diseñados para «${genreLabel}», partiendo de tus intereses y experiencias (humanismo, filosofía, Guatemala, edición, lenguaje y dilemas morales sin sermón) y respaldados en el Manual v1.9.`,
      structuralNotes: [
        `Convenciones de «${genreLabel}» respetadas antes de cualquier giro (regla del Narratólogo).`,
        "Cada propuesta incluye mapa de la pérdida (Cap. 2.1), objeto testigo (Cap. 13.7) y respaldo explícito en el Manual v1.9.",
      ],
      narrativeDebtsUpdate: [
        "Al elegir un tema, su objeto testigo pasará automáticamente a tu Biblia de historia como primera deuda narrativa.",
      ],
      styleAudit: [],
      themeSuggestions: chosenThemes,
    };
  }

  if (false) {
    const _unused = [
        {
          id: "trama_imprenta",
          title: "La última prueba de galera",
          theme: "Memoria, oficio del lenguaje y fidelidad frente a la obsolescencia",
          premise:
            "Un tipógrafo retirado en La Antigua recibe el encargo de componer en plomo un folleto póstumo que contradice la versión oficial sobre la desaparición de su hermano hace treinta años.",
          controllingIdea:
            "La honradez con las palabras exige aceptar el costo real de nombrar lo que una familia prefirió callar (McKee).",
          lossMap:
            "El protagonista pierde la paz doméstica que había comprado con treinta años de silencio; su sobrina pierde la imagen intacta del padre.",
          witnessObject:
            "Un componedor de bronce con tres tipos de plomo gastados que ya no marcan bien la letra «r».",
          framework: "Todorov (Ruptura del equilibrio) + Vargas Llosa (Dato escondido, Cap. 20.3)",
          manualBacking:
            "Cap. 2.1 (mapa de la pérdida), Cap. 3.3 («honradez» como eje moral), Cap. 13.7 (objeto testigo), Cap. 20.1 (Delibes: exactitud del oficio) y Cap. 4 (G-1–G-10).",
          whyItFitsAuthor:
            "Une tu pasión por la edición, el idioma y la honradez intelectual con una escena guatemalteca concreta y sobria, sin sermones.",
        },
        {
          id: "trama_algoritmo",
          title: "El corrector invisible",
          theme: "Ética de la inteligencia artificial, autoría y verdad frente a la comodidad",
          premise:
            "Un profesor de filosofía en la ciudad de Guatemala descubre que el sistema de IA que adoptó su facultad para corregir tesis está reescribiendo silenciosamente las citas históricas de un expediente cívico delicado.",
          controllingIdea:
            "Delegar el juicio moral en una máquina cómoda destruye la responsabilidad personal cuando más se necesita (Egri / Truby).",
          lossMap:
            "El profesor arriesga su cátedra y la amistad de veinte años con el decano que firmó el contrato; una alumna arriesga perder su graduación.",
          witnessObject:
            "Un ejemplar subrayado a lápiz con notas al margen en tinta verde que no coincide con la versión digital.",
          framework: "Truby (Argumento moral) + Borges (Ficción con rigor de documento, Cap. 20.6)",
          manualBacking:
            "Cap. 9 (disciplina de fuentes: «la firma es uno»), Cap. 12 (contención sin discurso), Cap. 20.6 (Borges: rigor documental y poda) y Cap. 20.7 (Pérez-Reverte: diálogo cortante con subtexto).",
          whyItFitsAuthor:
            "Cruza tu trabajo en ética de la IA, academia y humanismo con un suspenso intelectual sobrio y verosímil.",
        },
        {
          id: "trama_casa",
          title: "Los linderos del agua",
          theme: "Herencia familiar, justicia práctica y perdón sin sentimentalismo",
          premise:
            "Dos hermanos que llevan diez años sin hablarse deben medir juntos, durante una semana de lluvia en Sacatepéquez, la finca que heredaron para decidir qué parcela venden y cuál conservan para el caserío.",
          controllingIdea:
            "La justicia en lo pequeño solo es posible cuando se renuncia a tener la última palabra sobre el agravio antiguo (McKee).",
          lossMap:
            "Ambos pierden la comodidad del rencor ordenado; el hermano mayor pierde el control sobre la historia familiar.",
          witnessObject:
            "Una cinta métrica de tela engrasada y el plano en papel mantequilla con las medidas que dejó el padre.",
          framework: "Kishōtenketsu + Genette (Focalización interna estrecha y analepsis sobrias)",
          manualBacking:
            "Cap. 12.1–12.4 (contención y corte antes del clímax), E-23 (algo en las manos), Cap. 4 (G-9 voseo completo con tildes en diálogo) y Cap. 20.2 (García Márquez: objetos físicos que cargan la historia).",
          whyItFitsAuthor:
            "Permite desplegar tu oído para el diálogo guatemalteco natural, la precisión física y el dilema ético encarnado en acciones mínimas.",
        },
      ]; void _unused;
  }

  if (input.task === "build_editorial_plan") {
    const cleanTitle = input.novelTitle.trim() || "Nueva novela";
    const cleanPremise =
      input.premise.trim() ||
      "Un protagonista se enfrenta a una decisión moral concreta que pone a prueba su memoria y sus lealtades.";
    const cleanIdea =
      input.controllingIdea.trim() ||
      "La honradez en lo concreto exige pagar un costo real y renunciar a las coartadas cómodas (McKee).";

    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: `${fw.label} + Manual de estilo v1.9`,
      diagnosis: `Plan editorial y arquitectura de estilo construidos para «${cleanTitle}» conforme al Manual v1.9. Define voz, ritmo, presupuesto emocional, política de léxico guatemalteco (G-1–G-10), maestros faro (Cap. 19–20) y escaleta de cinco capítulos.`,
      structuralNotes: [
        `Premisa operativa: ${cleanPremise}`,
        "Respaldo Manual v1.9: cada capítulo tiene un objetivo narratológico y una regla dominante del manual para guiar la redacción párrafo por párrafo.",
      ],
      narrativeDebtsUpdate: [
        "Plantar el objeto testigo en el Capítulo 1 y cobrarlo transformado en el Capítulo 5.",
      ],
      styleAudit: [],
      editorialPlan: {
        controllingIdea: cleanIdea,
        structureModel: "Tres actos en cinco capítulos (McKee / Todorov)",
        narrativeVoice: input.voice,
        styleGuidelines: [
          "Regla de oro (Cap. 12): administrar la emoción sin nombrarla; cero adjetivos emocionales (E-13) y cero adverbios explicativos (E-14).",
          "Sintaxis y ritmo (Cap. 5 y 13.5): alternar frases de desarrollo sereno con frases cortas de cierre que detengan al lector (Machado, Cap. 19.4).",
          "Diálogo sobrio (Cap. 7 y 20.7): raya larga pegada («—»), verbos de habla neutros («dijo», «preguntó») y subtexto en lugar de explicaciones.",
          "Poda de inventario personal (Cap. 18): vigilar «con esa…», evitar el verbo «sentir» para emociones y no resumir las escenas centrales.",
        ],
        guatemalaPolicy: input.settingGuatemala
          ? "Español de Guatemala en redonda (Cap. 4, G-1–G-10): léxico regional integrado sin cursivas ni paréntesis explicativos; voseo completo con tildes («tenés», «mirá», «fijate», G-9) solo en boca de personajes que vosean; ortografía panhispánica estricta (G-8)."
          : "Español culto panhispánico (Cap. 6–8): norma RAE/ASALE vigente, sin localismos forzados ni calcos del inglés.",
        mentorAuthors: [
          "Miguel Delibes (Cap. 20.1): exactitud léxica del oficio y oralidad sin caricatura.",
          "Jorge Luis Borges (Cap. 20.6): poda del adjetivo previsible y serenidad documental.",
          "Mario Vargas Llosa (Cap. 20.3): dato escondido para tensar las escenas sin levantar la voz.",
        ],
        emotionalBudget:
          "Reservar el mayor peso emocional para dos quiebres (final del Cap. 3 y clímax del Cap. 5). Cortar cada escena una línea antes del desborde (E-20) y cerrar en un gesto físico u objeto testigo (Cap. 13.12).",
        actSetup:
          "Acto I (Cap. 1): mundo ordinario con una rutina concreta, aparición del objeto testigo y perturbación inicial (Todorov).",
        actConfrontation:
          "Acto II (Cap. 2–4): complicaciones crecientes, un dato escondido que reordena el pasado (Vargas Llosa) y la crisis donde cae la mentira del protagonista.",
        actResolution:
          "Acto III (Cap. 5): decisión irreversible en escena plena (no resumida, Cap. 18.5), cobro de la deuda narrativa y nuevo equilibrio sobrio.",
        protagonistArc: {
          name: protagonist === "El protagonista" ? "Anselmo Morales" : protagonist,
          role: "Protagonista",
          want: "Resolver el asunto con discreción sin alterar su vida ordenada.",
          need: "Asumir el costo de la verdad y dejar de protegerse detrás del silencio.",
          ghostWound: "Una omisión antigua que le ahorró un conflicto pero dañó a alguien cercano.",
          lieBelieved: "«Si nadie lo nombra en voz alta, el pasado deja de cobrar intereses».",
        },
        chapterOutline: [
          {
            number: 1,
            title: "Capítulo 1. La rutina y el encargo",
            summary:
              "Establecer el mundo ordinario con precisión física, introducir el objeto testigo y detonar el conflicto sin explicar su alcance.",
            manualFocus: "Cap. 13.1 (detalle concreto), E-23 (algo en las manos) y Cap. 20.1 (Delibes).",
          },
          {
            number: 2,
            title: "Capítulo 2. La primera contradicción",
            summary:
              "El protagonista busca una salida cómoda y choca con un interlocutor que oculta un dato clave (código hermenéutico de Barthes).",
            manualFocus: "Cap. 20.3 (dato escondido) y Cap. 20.7 (diálogo cortante con subtexto).",
          },
          {
            number: 3,
            title: "Capítulo 3. El punto de giro",
            summary:
              "Sale a la luz un hecho que invalida la coartada del protagonista; la escena se corta antes del desborde (E-20).",
            manualFocus: "Cap. 12.4 (corte antes del clímax) y Cap. 13.5 (frase corta tras frase larga).",
          },
          {
            number: 4,
            title: "Capítulo 4. El costo de sostener la mentira",
            summary:
              "Noche oscura del arco: el silencio empieza a dañar a un tercero y el protagonista pierde su margen de neutralidad.",
            manualFocus: "Cap. 13.4 (el cuerpo antes que el adjetivo) y Cap. 18.2 (evitar el verbo «sentir»).",
          },
          {
            number: 5,
            title: "Capítulo 5. La cuenta saldada",
            summary:
              "Decisión en escena plena, cobro del objeto testigo y cierre abierto sin moraleja (Cap. 13.12).",
            manualFocus: "Cap. 13.12 (final que no explica) y Cap. 20.2 (García Márquez: cierre seco).",
          },
        ],
      },
    };
  }

  if (input.task === "write_paragraph_options") {
    const existingParas = activeText
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const nextParaNum = existingParas.length + 1;
    const promptCue = input.instruction.trim();
    const cueClause = promptCue
      ? ` ${promptCue.replace(/\.$/, "")}.`
      : "";

    const opt1Text = isFirstPerson
      ? `Apoyé ${witnessObj} junto a la esquina gastada de la mesa y conté despacio las hojas antes de volver a cerrar la carpeta.${cueClause} Afuera pasó un bus frenando en la cuesta y las ventanas vibraron un segundo.`
      : `${protagonist} apoyó ${witnessObj} junto a la esquina gastada de la mesa y repasó con el pulgar el borde doblado del papel.${cueClause} Afuera pasó un bus frenando en la cuesta y los vidrios vibraron un segundo.`;

    const opt2Text = isFirstPerson
      ? `Me sequé las palmas en el pantalón y acerqué la silla a la lámpara.${cueClause} No había nada que discutir todavía. Solo el ruido parejo del agua en la pila del patio.`
      : `${protagonist} se secó las palmas en el pantalón y acercó la silla a la luz amarilla del foco.${cueClause} No había nada que discutir todavía. Solo el goteo parejo en la pila del patio.`;

    const opt3Text = input.settingGuatemala
      ? `—No dejés eso a la vista —dijo ${secondChar} sin levantar los ojos del cuaderno—. Si alguien pregunta hoy, nadie tocó ese cajón.${cueClause}`
      : `—No dejes eso a la vista —dijo ${secondChar} sin levantar los ojos del cuaderno—. Si alguien pregunta hoy, nadie tocó ese cajón.${cueClause}`;

    return {
      source: "local",
      model,
      fallbackReason,
      task: input.task,
      frameworkUsed: `${fw.label} + Manual v1.9`,
      diagnosis: `Tres opciones para el párrafo ${nextParaNum} de «${input.activeChapter?.title || "Capítulo activo"}», cada una respaldada en reglas concretas del Manual de estilo v1.9 y en un movimiento narratológico distinto.`,
      structuralNotes: [
        `Párrafo ${nextParaNum}: elige el enfoque que mejor administre la curva de tensión actual (objeto testigo, ritmo cortado o diálogo con subtexto).`,
      ],
      narrativeDebtsUpdate:
        openDebts.length > 0
          ? [`Deuda activa a tener presente: ${openDebts[0].promise}`]
          : [],
      styleAudit: [],
      paragraphOptions: [
        {
          id: "opt_a",
          label: "Opción 1 · Contención, objeto testigo y mundo indiferente",
          text: opt1Text,
          manualRules: ["E-2", "E-22", "E-23", "Cap. 13.7", "Cap. 20.2 García Márquez"],
          manualBacking:
            "Pone un objeto concreto en las manos del personaje (E-23, Cap. 13.7), evita nombrar emociones (E-13) y deja entrar el ruido indiferente del exterior (E-22).",
          narratologicalRole:
            "Ancla la escena en lo físico (código proairético de Barthes) y siembra continuidad material sin apresurar el conflicto.",
        },
        {
          id: "opt_b",
          label: "Opción 2 · Cuerpo antes que el adjetivo y ritmo cortado",
          text: opt2Text,
          manualRules: ["Cap. 13.4", "Cap. 13.5", "Cap. 19.4 Machado", "Cap. 20.6 Borges"],
          manualBacking:
            "Traduce la tensión a un gesto corporal verificable (Cap. 13.4), poda todo adjetivo emocional (Borges, Cap. 20.6) y remata con dos frases cortas que detienen el ritmo (Cap. 13.5).",
          narratologicalRole:
            "Ralentiza la duración escénica (Genette) para que el lector perciba la pausa antes de una decisión o revelación.",
        },
        {
          id: "opt_c",
          label: "Opción 3 · Dato escondido y diálogo seco con subtexto",
          text: opt3Text,
          manualRules: [
            "Cap. 7 (Raya larga)",
            input.settingGuatemala ? "Cap. 4 / G-9 (Voseo)" : "Cap. 6 (Norma RAE)",
            "Cap. 20.3 Vargas Llosa",
            "Cap. 20.7 Pérez-Reverte",
          ],
          manualBacking:
            "Abre fricción directa mediante diálogo con raya larga y verbo neutro «dijo» (Cap. 7), sin verbos teatrales ni explicación de lo que oculta el cajón (Vargas Llosa, Pérez-Reverte).",
          narratologicalRole:
            "Activa el código hermenéutico (Barthes) mediante un dato escondido que obliga al lector a preguntarse qué hay en el cajón.",
        },
      ],
    };
  }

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
        `Auditoría de estilo v1.9 sobre el capítulo activo: ${styleAudit.length} hallazgo(s) detectado(s).`,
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
        "Regla E-8 y E-11 del Manual v1.9: no defiendas al personaje ni lo vuelvas víctima sin sombra; su defecto es lo que hace que el lector se reconozca.",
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
      diagnosis: `Consulta respondida desde ${fw.label} y el Manual v1.9: ante «${input.instruction || "la situación actual del manuscrito"}», conviene distinguir primero si la fricción está en la fabula (lo que ocurre) o en el sjuzhet (el orden, la focalización y la duración escénica según Genette).`,
      structuralNotes: [
        `Aplicación de ${fw.short}: convierte cualquier explicación abstracta en un giro de expectativa (McKee) o en un enigma del código hermenéutico (Barthes).`,
        "Aplica la regla de oro del Manual v1.9 (Cap. 12): la emoción se administra, no se pide. Corta la escena una línea antes del clímax (E-20).",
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
    diagnosis: `Borrador generado localmente bajo ${fw.label} y el Manual v1.9: escena en focalización contenida (Genette), con objeto concreto en manos del personaje (E-2, E-23), diálogo con raya larga sin verbos teatrales y corte seco antes de explicar la emoción (E-20, Cap. 13.12).`,
    generatedTitle,
    generatedProse,
    structuralNotes: [
      `Estructura (${fw.short}): la escena desplaza la tensión mediante acción observable y subtexto (código proairético y hermenéutico de Barthes).`,
      `Reglas v1.9 aplicadas: cero adjetivos emocionales (E-13), acción con las manos (E-23) y cierre sin moraleja (Cap. 13.12).`,
    ],
    narrativeDebtsUpdate:
      openDebts.length > 0
        ? [`Recuerda avanzar o cobrar: ${openDebts[0].promise}`]
        : ["Planta una consecuencia física de esta escena en el siguiente capítulo."],
    styleAudit: auditProseWithManualV18(generatedProse),
  };
}
