import type { ChapterItem, StoryBible } from "@/types/editorial";

export interface SampleProjectPayload {
  title: string;
  premise: string;
  controlling_idea: string;
  structure_model: string;
  setting_guatemala: boolean;
  chapters: ChapterItem[];
  story_bible: StoryBible;
}

export function buildSampleProjectPayload(): SampleProjectPayload {
  const now = new Date().toISOString();
  const chapter1Id = "cap-1";

  const chapters: ChapterItem[] = [
    {
      id: chapter1Id,
      number: 1,
      title: "Capítulo 1. El inventario de la casa",
      summary:
        "Tomás regresa a la casa familiar de la calzada para liquidar la herencia tras la muerte de su padre, pero descubre un cuaderno de deudas sin cobrar que contradice la versión oficial de la familia.",
      content: [
        "La lluvia de las cuatro golpeaba las láminas del corredor con un ruido parejo que no dejaba oír la calle. Tomás dejó el maletín sobre la mesa del comedor, contó las cuatro llaves del llavero de bronce y probó la más gastada en el cajón del escritorio. La madera cedió con un chasquido seco.",
        "Adentro no estaba la escritura que le había pedido el notario, sino un cuaderno de tapas negras sujetado con un hule reseco y una lata redonda de galletas. En la primera hoja, con la letra menuda de su padre, había una columna de nombres de vecinos del barrio y cantidades pequeñas en quetzales, casi todas tachadas con una sola línea recta, menos las tres últimas.",
        "—Vos sabés que esa casa ya tiene comprador —dijo su hermana Clara desde la puerta, sin soltar la sombrilla—. Si te ponés a revolver papeles viejos, nos va a agarrar diciembre.",
        "Tomás no levantó la vista del cuaderno. Dobló la esquina de la última página, guardó el llavero en el bolsillo del pantalón y abrió la lata de galletas.",
      ].join("\n\n"),
      updatedAt: now,
    },
  ];

  const story_bible: StoryBible = {
    structural: {
      controllingIdea:
        "La honradez con los muertos se conquista cuando dejamos de administrar su memoria como un expediente y aceptamos la deuda que nos dejaron viva (McKee).",
      structureModel: "Tres actos con ruptura de equilibrio (McKee / Todorov)",
      actSetup:
        "Equilibrio aparente: Tomás llega a cerrar la sucesión y vender la casa en una semana. Detonante: en el escritorio falta la escritura y aparece el cuaderno de cuentas pendientes.",
      actConfrontation:
        "Cada uno de los tres deudores sin tachar revela un costado distinto del padre; Clara presiona por la firma de venta; en el punto medio Tomás descubre que la escritura fue dada en garantía por un favor callado.",
      actResolution:
        "Tomás decide entre cobrar para salvar su propio negocio o honrar el pacto silencioso del padre; el cierre queda en un gesto concreto con las llaves de la casa.",
      tensionCurve:
        "Inicio contenido (lluvia y cajón) → pico 1 al hallar el cuaderno → fricción doméstica con Clara → ascenso progresivo con los tres nombres pendientes → clímax en la notaría.",
      informationAsymmetry:
        "El lector percibe desde el primer capítulo que el padre escondió algo en la lata de galletas antes de que Clara lo sepa; ninguno de los dos conoce todavía el contenido exacto de la lata.",
      structuralIssues: [
        "Conviene plantar en el capítulo 2 la presión financiera real de Tomás para que el conflicto entre deseo externo (vender rápido) y necesidad interna (saldar la deuda moral) tenga peso físico (Truby).",
      ],
      frameworkCitations: [
        "McKee (Idea controladora y giro de expectativa)",
        "Todorov (Ruptura del equilibrio inicial)",
        "Genette (Focalización interna fija en tercera persona estrecha)",
        "Barthes (Código hermenéutico en la lata cerrada y los tres nombres sin tachar)",
      ],
    },
    characters: [
      {
        id: "char-tomas",
        name: "Tomás Morales",
        role: "Protagonista",
        arcType: "Transformative",
        arcTypeLabel: "Transformación",
        framework: "Argumento moral (Truby) y arco de transformación (Vogler)",
        want: "Liquidar la casa familiar en quince días y regresar a su despacho sin deudas.",
        need: "Reconocer que la rectitud de su padre no se medía en papeles firmados, sino en acuerdos de palabra.",
        ghostWound:
          "Hace diez años discutió con su padre por negarse a seguir con el taller familiar y solo volvió para el entierro.",
        lieBelieved:
          "Cree que todo vínculo se cierra limpiamente cuando las cuentas quedan en cero sobre un papel.",
        ordinaryWorld:
          "Contador metódico que resuelve problemas con carpetas y fechas límite.",
        catalyst:
          "Halla el cuaderno con tres nombres sin tachar en lugar de la escritura.",
        midpointShift:
          "Falsa derrota: descubre que la escritura no está extraviada, sino empeñada por un vecino enfermo.",
        darkNight:
          "Clara rompe con él al saber que la venta puede caerse; Tomás queda solo en la casa vacía con el cuaderno.",
        transformation:
          "Deja de exigir recibos imposibles y paga la última deuda en silencio antes de entregar las llaves.",
      },
      {
        id: "char-clara",
        name: "Clara Morales",
        role: "Oponente espejo (Truby)",
        arcType: "Steadfast",
        arcTypeLabel: "Firmeza con matiz",
        framework: "Oponente espejo (Truby) y función de guardián del umbral (Vogler)",
        want: "Vender la casa cuanto antes para sostener a sus hijos sin depender de nadie.",
        need: "Que Tomás reconozca que ella cargó con los últimos años de la enfermedad del padre.",
        ghostWound:
          "Se quedó cuidando la casa mientras su hermano hacía carrera fuera.",
        lieBelieved:
          "Cree que remover el pasado es un lujo de quien no pagó los cuidados diarios.",
        ordinaryWorld: "Práctica, cansada y decidida a cerrar la sucesión.",
        catalyst: "Ve a Tomás abrir el escritorio del padre en vez de llamar al comprador.",
        midpointShift: "Recibe una oferta con fecha límite que obliga a decidir en 48 horas.",
        darkNight: "Enfrenta a Tomás en el corredor sobre lo que costó quedarse.",
        transformation: "No renuncia a su pragmatismo, pero respeta el último encargo del padre.",
      },
    ],
    debts: [
      {
        id: "debt-1",
        promise: "Los tres nombres sin tachar en el cuaderno de tapas negras.",
        plantedIn: "Capítulo 1",
        payoffTarget: "Capítulos 2 a 4",
        status: "open",
      },
      {
        id: "debt-2",
        promise: "Lo que guarda la lata redonda de galletas que Tomás acaba de abrir.",
        plantedIn: "Capítulo 1",
        payoffTarget: "Capítulo 2",
        status: "open",
      },
    ],
    lossMap: [
      {
        id: "loss-1",
        whatIsLost: "La casa familiar de la calzada y el corredor de lámina.",
        whoKnows: "Clara y Tomás",
        whenKnown: "Desde el capítulo 1 (dolor compartido)",
        effect: "Establece el horizonte concreto de la pérdida (Cap. 2.1).",
      },
      {
        id: "loss-2",
        whatIsLost: "La certeza de que el padre dejó todo en orden legal.",
        whoKnows: "Tomás y el lector antes que Clara",
        whenKnown: "Al abrir el escritorio (angustia por asimetría)",
        effect: "Activa el código hermenéutico (Barthes) y la tensión entre hermanos.",
      },
    ],
    witnessObjects: [
      "El llavero de bronce con cuatro llaves",
      "El cuaderno de tapas negras con hule reseco",
      "La lata redonda de galletas",
    ],
  };

  return {
    title: "La casa de la calzada",
    premise:
      "Al volver a liquidar la casa familiar en Guatemala, un contador descubre que su padre dejó tres deudas de palabra sin cerrar y debe elegir entre la venta rápida o la honradez silenciosa.",
    controlling_idea: story_bible.structural.controllingIdea,
    structure_model: story_bible.structural.structureModel,
    setting_guatemala: true,
    chapters,
    story_bible,
  };
}
