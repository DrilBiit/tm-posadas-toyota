export const TMSA_COMPANY_NAME =
  "TM S.A. — Concesionario Oficial TOYOTA para la provincia de Misiones";
export const TMSA_GROUP_NAME = "Grupo Metropol";
export const TMSA_HISTORY =
  "Iniciada en 1993 en Posadas · Sucursal Eldorado sumada en 2008";
export const TMSA_WHATSAPP_NUMBER = "543764398672";
export const TMSA_WHATSAPP_DIRECT_URL = "https://wa.me/543764398672";
export const TMSA_PHONE_DISPLAY = "0810-555-8672";
export const TMSA_PHONE_HREF = "tel:08105558672";
export const TMSA_EMAIL = "info@tmsa.com.ar";
export const TMSA_EMAIL_HREF = "mailto:info@tmsa.com.ar";
export const TMSA_HOURS =
  "Lunes a Viernes de 8:00 a 18:00 hs · Sábados de 8:00 a 12:00 hs (Guardia comercial y Posventa)";
export const TMSA_OFFICIAL_SITE = "https://tmsa.com.ar/";
export const TMSA_ESTORE_URL = "https://estore.tmsa.com.ar/";

export const TMSA_SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/toyota.misiones/",
  facebook: "https://www.facebook.com/TMs.a.Concesionario/",
} as const;

export const TMSA_CERTIFICATIONS = [
  {
    id: "iso-9001",
    label: "ISO 9001",
    description: "Sistema de Gestión de Calidad",
    href: "https://tmsa.com.ar/2022/wp-content/uploads/2023/09/ISO-9001-C616052-0-es-ES-20230918-20230918055324.pdf",
  },
  {
    id: "iso-14001",
    label: "ISO 14001",
    description: "Sistema de Gestión Ambiental",
    href: "https://tmsa.com.ar/2022/wp-content/uploads/2023/09/ISO-14001-C616051-0-es-ES-20230918-20230918055244.pdf",
  },
] as const;

export const KINTO_PHONE_DISPLAY = "0800-888-MOBI";
export const KINTO_PHONE_HREF = "tel:08008886624";

export type TmsaBranchId = "posadas" | "eldorado";

export interface TmsaBranch {
  id: TmsaBranchId;
  name: string;
  label: string;
  address: string;
  hours: string;
  whatsappNumber: string;
}

export const TMSA_BRANCHES: Record<TmsaBranchId, TmsaBranch> = {
  posadas: {
    id: "posadas",
    name: "Posadas",
    label: "Casa Central",
    address: "Av. Uruguay Nº 5550 - C.P. 3300, Posadas, Misiones",
    hours: TMSA_HOURS,
    whatsappNumber: TMSA_WHATSAPP_NUMBER,
  },
  eldorado: {
    id: "eldorado",
    name: "Eldorado",
    label: "Sucursal Norte",
    address: "Av. San Martín (E) Nº 2554 Km 10 - C.P. 3380, Eldorado, Misiones",
    hours: TMSA_HOURS,
    whatsappNumber: TMSA_WHATSAPP_NUMBER,
  },
};

/**
 * Centralized WhatsApp URL builder for ALL CTAs across TM S.A.
 * Always targets https://wa.me/543764398672?text=...
 */
export function buildTmsaWhatsAppUrl(detail: string): string {
  const message = `👋 ¡Hola! Quiero realizar una consulta: ${detail}`;
  return `${TMSA_WHATSAPP_DIRECT_URL}?text=${encodeURIComponent(message)}`;
}

// ---------------------------------------------------------------------------
// 0km Catalog (12 active official Toyota models — NO Prius, NO Camry, NO fake prices)
// ---------------------------------------------------------------------------

export type CatalogCategory =
  | "Todos"
  | "Pick-ups"
  | "SUV"
  | "Híbridos"
  | "Sedán & Hatch"
  | "Utilitarios";

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  "Todos",
  "Pick-ups",
  "SUV",
  "Híbridos",
  "Sedán & Hatch",
  "Utilitarios",
];

export type VehicleBodyType =
  | "pickup"
  | "pickup-gr"
  | "suv"
  | "suv-compact"
  | "offroad"
  | "sedan"
  | "hatch"
  | "van";

export interface ModelStat {
  valor: string;
  label: string;
}

export interface ModelChapter {
  numero: "01" | "02" | "03";
  eyebrow: "Diseño" | "Performance & Eficiencia" | "Interior & Tecnología";
  titulo: string;
  texto: string;
}

export interface NewVehicleModel {
  id: string;
  slug: string;
  name: string;
  categories: Exclude<CatalogCategory, "Todos">[];
  badge?: string;
  badgeTone?: "hybrid" | "gr" | "utility" | "default";
  tagline: string;
  description: string;
  highlights: string[];
  bodyType: VehicleBodyType;
  accentLabel: string;
  stats: [ModelStat, ModelStat, ModelStat];
  capitulos: [ModelChapter, ModelChapter, ModelChapter];
  etoyotaUrl?: string;
}

export const NEW_MODELS: NewVehicleModel[] = [
  {
    id: "hilux",
    slug: "hilux",
    name: "Hilux",
    categories: ["Pick-ups"],
    tagline: "Superación por encima del cambio.",
    description:
      "La nueva generación de Hilux viene a demostrar una vez más que sólo una Hilux puede superar una Hilux, con chasis y carrocería más reforzados, motorización más potente y eficiente e increíble confort interior.",
    highlights: [
      "Chasis y carrocería reforzados para todo tipo de desafíos",
      "Motorización potente y eficiente con respaldo oficial",
      "Asistencia y repuestos originales en Posadas y Eldorado",
    ],
    bodyType: "pickup",
    accentLabel: "PICK-UP",
    stats: [
      { valor: "4x2 / 4x4", label: "Versiones según configuración" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
      { valor: "3D", label: "Showroom interactivo disponible" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Líneas robustas y emocionales",
        texto:
          "La nueva generación de Hilux viene a demostrar una vez más que sólo una Hilux puede superar una Hilux. Sus novedades estéticas están impulsadas por líneas de diseño robustas y emocionales, acompañadas de una carrocería más reforzada.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Capaz de superar todo tipo de desafíos",
        texto:
          "Incrementa la robustez de su nuevo chasis y suma una motorización más potente y eficiente para responder con solvencia tanto en el trabajo intensivo como en los caminos más exigentes de Misiones.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Tecnología de avanzada e increíble confort",
        texto:
          "Equipada con tecnología de avanzada e increíble confort interior, combina la fortaleza histórica de Hilux con una experiencia de manejo refinada y el respaldo oficial de TM S.A. en Posadas y Eldorado.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km/pick-up?start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "hilux-gr-sport",
    slug: "hilux-gr-sport",
    name: "Hilux GR Sport",
    categories: ["Pick-ups"],
    badge: "GR",
    badgeTone: "gr",
    tagline: "Todo el espíritu deportivo del mundo TOYOTA GAZOO RACING.",
    description:
      "El espíritu de la Nueva Hilux GR Sport es expandir aún más la confianza de manejo, anclado en una mayor erogación de potencia y mejoras en la suspensión.",
    highlights: [
      "Estética exterior deportiva y sofisticada Gazoo Racing",
      "Suspensión recalibrada para mayor confianza de manejo",
      "Disponible en motorizaciones V6 y diésel de alta performance",
    ],
    bodyType: "pickup-gr",
    accentLabel: "GAZOO RACING",
    stats: [
      { valor: "TGR", label: "ADN Toyota Gazoo Racing" },
      { valor: "V6 / TDI", label: "Performance deportiva y diésel" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Estética deportiva y sofisticada",
        texto:
          "La estética exterior de la Hilux GR Sport presenta una imagen más deportiva y, a la vez, más sofisticada, reflejando todo el espíritu competitivo del mundo TOYOTA GAZOO RACING.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Mayor potencia y suspensión recalibrada",
        texto:
          "La mayor entrega de potencia del motor V6 se complementa y soporta con una suspensión recalibrada para adaptarse a mayores aceleraciones y nuevas distribuciones de peso, mientras las versiones diésel mantienen un excelente nivel de performance.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Confianza de manejo para cualquier desafío",
        texto:
          "Cada detalle está pensado para expandir aún más la confianza de manejo dentro y fuera del asfalto, preparada para cualquier desafío con el respaldo posventa oficial de TM S.A.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km/deportivos?prefn1=modelName&prefv1=Hilux+GR-Sport&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "sw4",
    slug: "sw4",
    name: "SW4",
    categories: ["SUV"],
    tagline: "Bienvenido a tu momento.",
    description:
      "La nueva SW4 llegó para demostrar que se puede combinar de manera perfecta toda la fortaleza con máxima elegancia y sofisticación.",
    highlights: [
      "Combinación perfecta de fortaleza y sofisticación SUV",
      "Arquitectura robusta preparada para ciudad y travesías",
      "Asesoramiento y posventa oficial TM S.A. en Misiones",
    ],
    bodyType: "offroad",
    accentLabel: "SUV 4X4",
    stats: [
      { valor: "SUV", label: "Fortaleza y máxima elegancia" },
      { valor: "4x4", label: "Capacidad todoterreno Toyota" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Presencia imponente con máxima elegancia",
        texto:
          "La nueva SW4 llegó para demostrar que se puede combinar de manera perfecta toda la fortaleza estructural con máxima elegancia y sofisticación en cada trazo exterior.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Fortaleza diseñada para cualquier camino",
        texto:
          "Construida bajo los más altos estándares de durabilidad de Toyota, entrega solvencia, estabilidad y respuesta confiable tanto en rutas de largo alcance como en caminos exigentes.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Sofisticación pensada para cada ocupante",
        texto:
          "Un habitáculo amplio y refinado que acompaña cada viaje con confort superior, equipamiento de primer nivel y la tranquilidad del servicio oficial TM S.A. en Posadas y Eldorado.",
      },
    ],
  },
  {
    id: "corolla",
    slug: "corolla",
    name: "Corolla",
    categories: ["Sedán & Hatch"],
    tagline: "Calidad, diseño, confort y durabilidad.",
    description:
      "Corolla es la combinación perfecta de calidad, diseño, confort y durabilidad. Sus más de 40 millones de unidades comercializadas a nivel mundial, desde su lanzamiento en 1966, lo posicionaron como el “Auto Más Vendido de la Historia”.",
    highlights: [
      "Más de 40 millones de unidades vendidas desde 1966",
      "El auto más vendido de la historia a nivel mundial",
      "Disponible también a través de Toyota Plan oficial",
    ],
    bodyType: "sedan",
    accentLabel: "SEDÁN",
    stats: [
      { valor: "+40M", label: "Unidades vendidas desde 1966" },
      { valor: "Nº 1", label: "Auto más vendido de la historia" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Elegancia atemporal que trasciende generaciones",
        texto:
          "Corolla es la combinación perfecta de calidad, diseño, confort y durabilidad. Una silueta sedán equilibrada que evoluciona generación tras generación sin perder su esencia.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Confiabilidad probada en todo el mundo",
        texto:
          "Sus más de 40 millones de unidades comercializadas a nivel mundial desde su lanzamiento en 1966 lo posicionaron como el “Auto Más Vendido de la Historia”: es decir, el más elegido.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Confort superior en ciudad y ruta",
        texto:
          "Pensado para disfrutar cada trayecto con suavidad de marcha, ergonomía precisa y el respaldo integral de TM S.A. en Misiones, incluyendo acceso por compra directa o Toyota Plan.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km/autos?cgid=Autos&prefn1=modelName&prefv1=Corolla&dealer=TMS%7CPOSA",
  },
  {
    id: "corolla-hybrid",
    slug: "corolla-hybrid",
    name: "Corolla Hybrid",
    categories: ["Sedán & Hatch", "Híbridos"],
    badge: "Híbrido",
    badgeTone: "hybrid",
    tagline: "Siempre adelante.",
    description:
      "El nuevo sistema híbrido auto recargable de Corolla está compuesto por dos motores (naftero 1.8L + eléctrico) que trabajan conjuntamente para brindar una experiencia de conducción única.",
    highlights: [
      "Sistema híbrido autorrecargable (naftero 1.8L + eléctrico)",
      "Toyota Safety Sense (TSS) para mitigar o evitar accidentes",
      "Garantía oficial de 8 años o 160.000 km en componentes híbridos",
    ],
    bodyType: "sedan",
    accentLabel: "HYBRID",
    stats: [
      { valor: "1.8L HEV", label: "Motor naftero + eléctrico autorrecargable" },
      { valor: "TSS", label: "Toyota Safety Sense de serie" },
      { valor: "8 Años", label: "Garantía sistema híbrido oficial" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Estilo sedán con identidad electrificada",
        texto:
          "Mantiene las líneas estilizadas y aerodinámicas de Corolla, integrando la identidad híbrida de Toyota para quienes buscan eficiencia sin resignar presencia ni elegancia.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Dos motores trabajando en perfecta armonía",
        texto:
          "El sistema híbrido autorrecargable de Corolla está compuesto por dos motores —naftero 1.8L y eléctrico— que trabajan conjuntamente para brindar una experiencia de conducción única, silenciosa y eficiente sin necesidad de enchufar.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Protección activa Toyota Safety Sense",
        texto:
          "El sistema de seguridad Toyota Safety Sense (TSS) complementa al conductor en diversas situaciones de peligro para mitigar o evitar accidentes de tránsito, elevando la tranquilidad a bordo.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km?prefn1=fuel&prefn2=modelName&prefv1=Hybrid&prefv2=Corolla+Hybrid&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "corolla-cross",
    slug: "corolla-cross",
    name: "Corolla Cross",
    categories: ["SUV", "Híbridos"],
    badge: "Híbrido / 2.0L",
    badgeTone: "hybrid",
    tagline: "Llegó la SUV que estabas esperando.",
    description:
      "Con el ADN Toyota que te asegura máxima seguridad y confort. Una propuesta SUV con motorización híbrida 1.8L o naftera Dynamic Force 2.0L, 7 airbags de serie y Toyota Safety Sense.",
    highlights: [
      "Dos propuestas motrices: Híbrido 1.8L o Dynamic Force 2.0L",
      "7 airbags de serie, VSC, TRC y Toyota Safety Sense",
      "Habitabilidad perfeccionada y amplia visibilidad familiar",
    ],
    bodyType: "suv",
    accentLabel: "SUV · HEV",
    stats: [
      { valor: "1.8L / 2.0L", label: "Híbrido autorrecargable o Dynamic Force" },
      { valor: "7 Airbags", label: "De serie + VSC, TRC y TSS" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "ADN Toyota en formato SUV familiar",
        texto:
          "Con el ADN Toyota que asegura máxima seguridad y confort, Corolla Cross se suma a la línea SUV y a la propuesta ECO híbrida con una amplitud que la convierte en la mejor opción para la familia.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Sistema híbrido 1.8L o Dynamic Force 2.0L",
        texto:
          "Presenta dos propuestas de motorizaciones modernas y eficientes: un sistema híbrido único en el segmento que combina un motor a combustión de 1.8 litros y uno eléctrico, y una motorización “Dynamic Force” de 2.0 litros que equilibra bajo consumo y gran potencia.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Habitabilidad superior y 7 airbags de serie",
        texto:
          "La habitabilidad fue perfeccionada gracias a la mejora en la posición de conducción, espacio, comodidad y visibilidad. En seguridad suma 7 airbags de serie, control de estabilidad (VSC), control de tracción (TRC) y el sistema de seguridad activa Toyota Safety Sense.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km/suv?prefn1=modelName&prefv1=Corolla+Cross&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "yaris-hatchback",
    slug: "yaris-hatchback",
    name: "Yaris Hatchback",
    categories: ["Sedán & Hatch"],
    tagline: "El hatchback cinco puertas de Toyota.",
    description:
      "Hay personas que viven los momentos y otros, más aventurados, que eligen crearlos. El nuevo Yaris representa esas convicciones: explorador, capaz y decidido.",
    highlights: [
      "Formato hatchback 5 puertas ágil para la vida urbana",
      "Diseño moderno y practicidad diaria con sello Toyota",
      "Financiación oficial disponible con Toyota Plan 70/30 y 100%",
    ],
    bodyType: "hatch",
    accentLabel: "HATCHBACK",
    stats: [
      { valor: "5 Puertas", label: "Hatchback urbano versátil" },
      { valor: "70/30 · 100%", label: "Disponible en Toyota Plan" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Actitud urbana para crear tus propios momentos",
        texto:
          "Hay personas que viven los momentos y otros, más aventurados, que eligen crearlos. El nuevo Yaris hatchback cinco puertas representa esas mismas convicciones: explorador, capaz y decidido.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Agilidad pensada para el movimiento diario",
        texto:
          "Protagonista y arquitecto de su propio destino, Yaris combina eficiencia urbana, maniobrabilidad ágil y la confiabilidad mecánica que caracteriza a toda la gama Toyota.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Confort compacto y acceso con Toyota Plan",
        texto:
          "Un interior práctico, cómodo y conectado para el uso cotidiano en Posadas, Eldorado y toda la provincia, con alternativas de compra directa y planes de ahorro oficiales.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km?prefn1=modelName&prefv1=Yaris+Hatchback&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "yaris-cross",
    slug: "yaris-cross",
    name: "Yaris Cross",
    categories: ["SUV", "Híbridos"],
    badge: "Híbrido / Flex",
    badgeTone: "hybrid",
    tagline: "Tu primer Toyota Híbrido.",
    description:
      "El nuevo Toyota Yaris Cross redefine el segmento de los SUV compactos en Argentina, combinando diseño moderno, posición de manejo elevada y una propuesta tecnológica pensada para la vida urbana.",
    highlights: [
      "Diseño SUV compacto moderno con posición de manejo elevada",
      "Interior confortable y conectado con Toyota Safety Sense",
      "Disponible en Toyota Plan XLI CVT Flex y XEI HEV Flex",
    ],
    bodyType: "suv-compact",
    accentLabel: "SUV COMPACTO",
    stats: [
      { valor: "HEV / Flex", label: "Eficiencia e innovación urbana" },
      { valor: "TSS", label: "Toyota Safety Sense avanzado" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Un nuevo referente entre los SUV compactos",
        texto:
          "El nuevo Toyota Yaris Cross redefine el segmento de los SUV compactos en Argentina, combinando diseño moderno, posición de manejo elevada y proporciones ágiles pensadas para la vida urbana.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Eficiencia, innovación y una nueva forma de moverse",
        texto:
          "Con la confiabilidad que distingue a Toyota y opciones pensadas para dar un salto de categoría, ofrece una conducción eficiente e innovadora tanto en ciudad como en ruta.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Cabina conectada y Toyota Safety Sense",
        texto:
          "Su interior confortable y conectado se complementa con sistemas de seguridad avanzados como Toyota Safety Sense, posicionándose como la puerta de entrada ideal al mundo SUV híbrido de Toyota.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km?prefn1=modelName&prefv1=Yaris+Cross+Hybrid&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "rav4",
    slug: "rav4",
    name: "RAV4",
    categories: ["SUV", "Híbridos"],
    badge: "Híbrido",
    badgeTone: "hybrid",
    tagline: "Más tecnología, más experiencias.",
    description:
      "La nueva RAV4 híbrida no solo tiene un look resistente, también es la RAV4 más rápida gracias a su sistema híbrido autorrecargable con 222 CV en versión AWD y 218 CV en versiones 4×2.",
    highlights: [
      "Potencia combinada de 222 CV (AWD) y 218 CV (4×2)",
      "Sistema híbrido autorrecargable sin necesidad de enchufar",
      "Garantía oficial de 8 años en componentes del sistema híbrido",
    ],
    bodyType: "suv",
    accentLabel: "HYBRID SUV",
    stats: [
      { valor: "222 CV", label: "Potencia combinada AWD (218 CV 4×2)" },
      { valor: "8 Años", label: "Garantía sistema híbrido oficial" },
      { valor: "HEV", label: "Regeneración automática al frenar" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Look resistente y esencia inconfundible",
        texto:
          "La nueva RAV4 híbrida combina una presencia robusta y contemporánea con múltiples versiones que conservan una esencia inconfundible en el segmento SUV.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "La RAV4 más rápida: hasta 222 CV híbridos",
        texto:
          "Su sistema híbrido autorrecargable combina dos motores (naftero + eléctrico) que entregan 222 CV en versión AWD y 218 CV en versiones 4×2. La batería se regenera automáticamente al desacelerar o frenar, sin necesidad de enchufarse.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Más tecnología para cada experiencia",
        texto:
          "Pensada para viajes largos y conducción diaria con máximo silencio de marcha, eficiencia inteligente y todo el soporte técnico especializado en vehículos híbridos de TM S.A.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km?prefn1=modelName&prefv1=RAV4+HEV&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "c-hr-hibrida",
    slug: "c-hr-hibrida",
    name: "C-HR Híbrida",
    categories: ["SUV", "Híbridos"],
    badge: "Híbrido",
    badgeTone: "hybrid",
    tagline: "El nuevo crossover híbrido de Toyota.",
    description:
      "Un crossover compacto desarrollado sobre la plataforma global GA-C (TNGA) con estética vanguardista, sistema híbrido autorrecargable 1.8L + eléctrico de 122 CV y transmisión automática eCVT.",
    highlights: [
      "Plataforma global GA-C basada en la filosofía TNGA",
      "Sistema híbrido autorrecargable 1.8L + eléctrico de 122 CV",
      "Transmisión automática eCVT para máximo rendimiento y bajo consumo",
    ],
    bodyType: "suv-compact",
    accentLabel: "HYBRID",
    stats: [
      { valor: "122 CV", label: "Potencia híbrida 1.8L + eléctrico" },
      { valor: "eCVT", label: "Transmisión automática eficiente" },
      { valor: "GA-C", label: "Plataforma global TNGA" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Estética vanguardista sobre plataforma TNGA",
        texto:
          "Desarrollado sobre la plataforma global GA-C, basada en la filosofía de fabricación TNGA, su estética vanguardista representa la evolución de las líneas de diseño de Toyota en un crossover compacto.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "122 CV híbridos con transmisión eCVT",
        texto:
          "Se presenta en una versión híbrida autorrecargable compuesta por un motor naftero de 1.8 litros y uno eléctrico que trabajan conjuntamente brindando 122 CV, acoplados a una transmisión automática eCVT para mejor rendimiento y bajo consumo.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Innovación enfocada en el conductor",
        texto:
          "Combina diseño distintivo, tecnología híbrida autorrecargable y la tranquilidad de contar con el respaldo oficial y garantía de componentes híbridos de TM S.A. en Misiones.",
      },
    ],
    etoyotaUrl: "https://tms.e.toyota.com.ar/inventory/c-hr",
  },
  {
    id: "land-cruiser-prado",
    slug: "land-cruiser-prado",
    name: "Land Cruiser Prado",
    categories: ["SUV"],
    tagline: "Equipada para el confort. Nacida todo terreno.",
    description:
      "La familia de vehículos Land Cruiser es la más prestigiosa dentro de los todo terreno de Toyota. Combina lujo, sofisticación y tecnología urbana con el empuje y resistencia off-road.",
    highlights: [
      "La familia todo terreno más prestigiosa de Toyota",
      "Combinación admirable de lujo, sofisticación y potencia",
      "Empuje y resistencia off-road con tecnología urbana",
    ],
    bodyType: "offroad",
    accentLabel: "4X4 LEGEND",
    stats: [
      { valor: "4x4", label: "Legado todo terreno Land Cruiser" },
      { valor: "Premium", label: "Sofisticación y confort superior" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "El encanto de lo aventurero con la perfección de la elegancia",
        texto:
          "La familia Land Cruiser es la más prestigiosa dentro de los vehículos todo terreno de Toyota. Land Cruiser Prado proyecta autoridad, elegancia y carácter en cualquier escenario.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Empuje y resistencia off-road sin concesiones",
        texto:
          "Logra una admirable combinación de lujo y potencia, ideal para quienes exigen la resistencia mecánica de un verdadero todo terreno junto con una marcha refinada en ciudad y ruta.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Equipada para el máximo confort",
        texto:
          "Pensada para quienes buscan sofisticación y tecnología en un vehículo urbano con espíritu expedicionario, respaldada por el servicio oficial TM S.A. en Posadas y Eldorado.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km?prefn1=modelName&prefv1=Land+Cruiser+300+HEV&start=0&sz=200&dealer=TMS%7CPOSA",
  },
  {
    id: "hiace",
    slug: "hiace",
    name: "Hiace",
    categories: ["Utilitarios"],
    badge: "Furgón / Minibus",
    badgeTone: "utility",
    tagline: "Llega para redefinir tu forma de trabajar.",
    description:
      "La nueva Toyota Hiace se destaca por 4 atributos principales: Performance, Confort, Seguridad y Diseño Funcional, disponible en versiones Furgón y Minibus.",
    highlights: [
      "Furgón: excelente maniobrabilidad y doble puerta lateral",
      "Minibus: puertas laterales eléctricas y Toyota Safety Sense",
      "Disponible también en Toyota Plan 100% (Furgón L2 H2 2.8 TDI)",
    ],
    bodyType: "van",
    accentLabel: "UTILITARIO",
    stats: [
      { valor: "2 Versiones", label: "Furgón de carga y Minibus" },
      { valor: "TSS", label: "Toyota Safety Sense en Minibus" },
      { valor: "10 Años", label: "Garantía Toyota 10 o 200.000 km" },
    ],
    capitulos: [
      {
        numero: "01",
        eyebrow: "Diseño",
        titulo: "Diseño funcional centrado en el usuario",
        texto:
          "Para esta nueva generación de Hiace, cada componente fue cuidadosamente diseñado con especial foco en los usuarios, elevando performance, confort, seguridad y diseño funcional a un nivel sin precedentes.",
      },
      {
        numero: "02",
        eyebrow: "Performance & Eficiencia",
        titulo: "Versión Furgón: versatilidad y maniobrabilidad",
        texto:
          "Con la versión Furgón descubrís una nueva forma de trabajar: su versatilidad brinda una excelente maniobrabilidad y cuenta con doble puerta lateral para que la carga y descarga sea mucho más práctica.",
      },
      {
        numero: "03",
        eyebrow: "Interior & Tecnología",
        titulo: "Versión Minibus: puertas eléctricas y Toyota Safety Sense",
        texto:
          "Lista para darle a cada pasajero la mayor seguridad y comodidad: sus puertas laterales eléctricas facilitan la entrada y salida, y suma el paquete Toyota Safety Sense para que cada recorrido cuente con la máxima seguridad.",
      },
    ],
    etoyotaUrl:
      "https://www.etoyota.com.ar/0km/comercial?sz=200&dealer=TMS%7CPOSA",
  },
];

export function getNewModelBySlug(slug: string): NewVehicleModel | undefined {
  return NEW_MODELS.find((m) => m.slug === slug);
}

export function getNextNewModel(slug: string): NewVehicleModel {
  const idx = NEW_MODELS.findIndex((m) => m.slug === slug);
  if (idx === -1) return NEW_MODELS[0];
  return NEW_MODELS[(idx + 1) % NEW_MODELS.length];
}

// ---------------------------------------------------------------------------
// Toyota Plan (9 exact real versions)
// ---------------------------------------------------------------------------

export interface ToyotaPlanVersion {
  id: string;
  modelId: string;
  modelLabel: string;
  name: string;
  planType: "70/30" | "100%";
  firstInstallment: string;
  subscriptionUrl: string;
}

export const TOYOTA_PLAN_VERSIONS: ToyotaPlanVersion[] = [
  {
    id: "yaris-xs-cvt-5p",
    modelId: "yaris-hatchback",
    modelLabel: "Yaris Hatchback",
    name: "YARIS XS CVT 5 PUERTAS",
    planType: "70/30",
    firstInstallment: "$305.097",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=30c9657e2cc6c4c2f33a23cbf1c56235914b318783f1748c77839d8c07dcdc8c",
  },
  {
    id: "yaris-xs-cvt-5p-flex",
    modelId: "yaris-hatchback",
    modelLabel: "Yaris Hatchback",
    name: "YARIS XS CVT 5P FLEX",
    planType: "100%",
    firstInstallment: "$341.742",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=79d1d3baace7cfcfab5f735afdd24fdad5c0de57c5f0d2d782932b52384b6b1e",
  },
  {
    id: "yaris-cross-xli-cvt-flex",
    modelId: "yaris-cross",
    modelLabel: "Yaris Cross",
    name: "YARIS CROSS XLI 1.5 CVT FLEX",
    planType: "70/30",
    firstInstallment: "$352.540",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=1e633c0bd87e6910192a8bf76b921d60d04d8b2cddab4949a72275a76a8bad5d",
  },
  {
    id: "yaris-cross-xei-hev-flex",
    modelId: "yaris-cross",
    modelLabel: "Yaris Cross",
    name: "YARIS CROSS XEI HEV 1.5 ECVT FLEX",
    planType: "70/30",
    firstInstallment: "$410.930",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=dd1b26da7eb712a92d664697b34ffc70247add7c35783410a119d0695b72d521",
  },
  {
    id: "nueva-hilux-4x2-dc-dx-mt",
    modelId: "hilux",
    modelLabel: "Hilux",
    name: "NUEVA HILUX 4X2 D/C DX M/T",
    planType: "70/30",
    firstInstallment: "$450.955",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=1cd951396f7da0116f7adaaf31ecc12463ae272707cd858db18d0e30a4efbd81",
  },
  {
    id: "corolla-20-xli-cvt",
    modelId: "corolla",
    modelLabel: "Corolla",
    name: "COROLLA 2.0 XLI CVT",
    planType: "70/30",
    firstInstallment: "$494.777",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=a170e25c6affbe03e9bf5c4802ed70241f8e8769d4c53d5f7bf65fd6beb63ddb",
  },
  {
    id: "corolla-cross-xli-20-cvt",
    modelId: "corolla-cross",
    modelLabel: "Corolla Cross",
    name: "COROLLA CROSS XLI 2.0 CVT",
    planType: "70/30",
    firstInstallment: "$582.729",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=159fd4866c42cc4dde750b5b8fea211eeaee86d71599c89836a14ae8b28ad938",
  },
  {
    id: "nueva-hilux-4x4-dc-dx-at",
    modelId: "hilux",
    modelLabel: "Hilux",
    name: "NUEVA HILUX 4X4 D/C DX A/T",
    planType: "100%",
    firstInstallment: "$586.218",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=e3778baa923483613e29f8bd52d906391563b0e192239b27942f0c468853808e",
  },
  {
    id: "hiace-furgon-l2-h2-28-tdi",
    modelId: "hiace",
    modelLabel: "Hiace",
    name: "HIACE FURGÓN L2 H2 2.8 TDI 6AT 3A 5P",
    planType: "100%",
    firstInstallment: "$691.916",
    subscriptionUrl:
      "https://suscripcion.toyotaplan.com.ar/?external=784ff3a00eceda216936dfa9ca752dea5681c63f383c58bc8ceaafece78bec96",
  },
];

// ---------------------------------------------------------------------------
// Usados Multimarca (4 exact active vehicles in tmsa.com.ar)
// ---------------------------------------------------------------------------

export interface UsedVehicle {
  id: string;
  brand: string;
  name: string;
  year: number;
  km: string;
  price: string;
  previousPrice?: string;
  priceWithoutNationalTaxes: string;
  bodyType: VehicleBodyType;
  transmissionNote: string;
}

export const USED_VEHICLES: UsedVehicle[] = [
  {
    id: "ford-ka-freestyle-2020",
    brand: "Ford",
    name: "FORD KA FREESTYLE SE 1.5L MT",
    year: 2020,
    km: "55.300 km",
    price: "$20.000.000",
    priceWithoutNationalTaxes: "$16.528.925,62",
    bodyType: "hatch",
    transmissionNote: "Manual · 1.5L",
  },
  {
    id: "renault-sandero-rs-2018",
    brand: "Renault",
    name: "RENAULT NUEVO SANDERO RS",
    year: 2018,
    km: "93.800 km",
    price: "$19.100.000",
    priceWithoutNationalTaxes: "$15.785.123,97",
    bodyType: "hatch",
    transmissionNote: "Deportivo RS",
  },
  {
    id: "peugeot-208-active-2020",
    brand: "Peugeot",
    name: "PEUGEOT 208 ACTIVE 1.6L",
    year: 2020,
    km: "95.000 km",
    price: "$15.800.000",
    previousPrice: "$17.000.000",
    priceWithoutNationalTaxes: "$13.057.851,24",
    bodyType: "hatch",
    transmissionNote: "Nafta · 1.6L",
  },
  {
    id: "renault-duster-privilege-2016",
    brand: "Renault",
    name: "RENAULT DUSTER PH2 PRIVILEGE 2.0 4X4",
    year: 2016,
    km: "152.300 km",
    price: "$18.900.000",
    previousPrice: "$19.800.000",
    priceWithoutNationalTaxes: "$15.619.834,71",
    bodyType: "suv",
    transmissionNote: "4x4 · 2.0L",
  },
];

// ---------------------------------------------------------------------------
// Ecosystem Bento Grid (4 cards)
// ---------------------------------------------------------------------------

export interface EcosystemExternalLink {
  label: string;
  href: string;
}

export interface EcosystemItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights?: string[];
  benefitNote?: string;
  ctaLabel: string;
  ctaHref?: string;
  whatsappDetail: string;
  imageSrc: string;
  targetSection?: string;
  externalLinks?: EcosystemExternalLink[];
  phoneDisplay?: string;
  phoneHref?: string;
  icon: "plan" | "kinto" | "estore" | "service";
}

export const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  {
    id: "eco-plan",
    eyebrow: "Ahorro & Financiación",
    title: "Toyota Plan & Financiación",
    description:
      "Accedé a tu Toyota 0km con planes 70/30 y 100%, cuotas transparentes, suscripción online oficial y asesoramiento personalizado en Posadas y Eldorado.",
    ctaLabel: "Ver planes activos",
    whatsappDetail: "Toyota Plan & Financiación oficial",
    imageSrc: "/images/bento/toyota-plan.webp",
    targetSection: "#toyota-plan",
    icon: "plan",
  },
  {
    id: "eco-kinto",
    eyebrow: "Movilidad Share & Fleet",
    title: "Kinto Movilidad Flexible",
    description:
      "Alquilá un Toyota por hora, día o semana con seguro incluido, suscripción personal flexible o gestión de flota corporativa.",
    ctaLabel: "Consultar por WhatsApp",
    whatsappDetail: "Kinto Movilidad Flexible (alquiler de un Toyota)",
    imageSrc: "/images/bento/kinto.webp",
    externalLinks: [
      { label: "KINTO Share", href: "https://www.kinto-mobility.com.ar/share" },
      {
        label: "KINTO One Fleet",
        href: "https://www.kinto-mobility.com.ar/one-fleet",
      },
      {
        label: "KINTO One Personal",
        href: "https://www.kinto-mobility.com.ar/one-personal",
      },
    ],
    phoneDisplay: KINTO_PHONE_DISPLAY,
    phoneHref: KINTO_PHONE_HREF,
    icon: "kinto",
  },
  {
    id: "eco-estore",
    eyebrow: "Toyota Collection & Accesorios",
    title: "E-store Oficial",
    description:
      "Accesorios originales y merchandising oficial Toyota Collection con respaldo TM S.A.",
    highlights: [
      "Kit Matero GR ($215.450)",
      "Taza WEC ($28.600)",
      "Vaso Térmico ($75.093)",
      "Campera Anorak ($252.222)",
    ],
    benefitNote:
      "Hasta 12 cuotas sin interés + 20% reintegro con Ahora Misiones en sucursal.",
    ctaLabel: "Ir al E-store Oficial",
    ctaHref: TMSA_ESTORE_URL,
    whatsappDetail: "E-store Oficial y Toyota Collection",
    imageSrc: "/images/bento/estore.webp",
    icon: "estore",
  },
  {
    id: "eco-service",
    eyebrow: "Posventa Certificada",
    title: "Turnos de Servicio Postventa",
    description:
      "Mantenimiento oficial programado, repuestos genuinos y técnicos certificados Toyota bajo normas ISO 9001 e ISO 14001 en Posadas y Eldorado.",
    ctaLabel: "Agendar turno",
    whatsappDetail: "Turno de Servicio Postventa oficial",
    imageSrc: "/images/bento/postventa.webp",
    icon: "service",
  },
];
