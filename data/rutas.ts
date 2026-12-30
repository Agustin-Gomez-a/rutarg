export type TipoPiso = "Asfalto" | "Ripio" | "Mixto";
export type SenalCelular = "Buena" | "Intermitente" | "Sin señal en tramos";
export type DificultadRuta = "Fácil" | "Intermedia" | "Exigente";

export type Ruta = {
  id: string;
  slug: string;
  titulo: string;
  provincia: string;
  region: string;
  km: number;
  tipo_piso: TipoPiso;
  mejor_epoca: string;
  estaciones_clave: string[];
  senal_celular: SenalCelular;
  dificultad: DificultadRuta;
  punto_encuentro_sugerido: string;
  descripcion_editorial: string;
  imagen_portada: string;
  coords: { lat: number; lon: number };
};

export const RUTAS: Ruta[] = [
  {
    id: "ruta-potrerillos",
    slug: "vuelta-dique-potrerillos",
    titulo: "Vuelta al dique Potrerillos",
    provincia: "Mendoza",
    region: "Cuyo",
    km: 124,
    tipo_piso: "Asfalto",
    mejor_epoca: "Septiembre a Mayo",
    estaciones_clave: [
      "YPF Acceso Sur (Godoy Cruz)",
      "Shell Luján de Cuyo",
      "YPF Cacheuta / Potrerillos",
    ],
    senal_celular: "Buena",
    dificultad: "Fácil",
    punto_encuentro_sugerido: "YPF Acceso Sur, Godoy Cruz",
    descripcion_editorial:
      "Curvas suaves de montaña bordeando el espejo turquesa del dique con la Cordillera de los Andes de frente. Ideal para primeras rodadas en grupo.",
    imagen_portada: "/images/rutas/potrerillos.jpg",
    coords: { lat: -32.98, lon: -69.18 },
  },
  {
    id: "ruta-cafayate",
    slug: "rn-68-cafayate",
    titulo: "RN 68 — Quebrada de las Conchas a Cafayate",
    provincia: "Salta",
    region: "Noroeste",
    km: 188,
    tipo_piso: "Asfalto",
    mejor_epoca: "Abril a Noviembre",
    estaciones_clave: [
      "YPF Cerrillos",
      "YPF Coronel Moldes",
      "YPF Cafayate (llegada)",
    ],
    senal_celular: "Intermitente",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "Plaza 9 de Julio, Salta",
    descripcion_editorial:
      "Uno de los trazados más icónicos del NOA: asfalto rápido entre formaciones rojizas como La Garganta del Diablo y El Anfiteatro.",
    imagen_portada: "/images/rutas/cafayate.jpg",
    coords: { lat: -26.07, lon: -65.98 },
  },
  {
    id: "ruta-7-lagos",
    slug: "ruta-7-lagos",
    titulo: "Ruta de los 7 Lagos (RN 40)",
    provincia: "Neuquén",
    region: "Patagonia",
    km: 110,
    tipo_piso: "Asfalto",
    mejor_epoca: "Noviembre a Abril",
    estaciones_clave: [
      "YPF Villa La Angostura",
      "YPF San Martín de los Andes (sin estaciones en el tramo intermedio)",
    ],
    senal_celular: "Sin señal en tramos",
    dificultad: "Fácil",
    punto_encuentro_sugerido: "YPF Villa La Angostura",
    descripcion_editorial:
      "Bosque andino patagónico, espejos de agua cristalina y curvas amplias. Imprescindible cargar tanque lleno antes de entrar al tramo.",
    imagen_portada: "/images/rutas/7-lagos.jpg",
    coords: { lat: -40.55, lon: -71.56 },
  },
  {
    id: "ruta-altas-cumbres",
    slug: "camino-altas-cumbres",
    titulo: "Camino de las Altas Cumbres (RP 34)",
    provincia: "Córdoba",
    region: "Centro",
    km: 115,
    tipo_piso: "Asfalto",
    mejor_epoca: "Marzo a Noviembre",
    estaciones_clave: [
      "YPF Villa Carlos Paz",
      "Shell Mina Clavero",
      "Parador El Cóndor (sin surtidor, solo descanso)",
    ],
    senal_celular: "Intermitente",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "YPF El Pato, Villa Carlos Paz",
    descripcion_editorial:
      "Subida técnica con curvas enlazadas y ráfagas de viento lateral en altura. Vistas panorámicas únicas del Valle de Traslasierra.",
    imagen_portada: "/images/rutas/altas-cumbres.jpg",
    coords: { lat: -31.64, lon: -64.78 },
  },
  {
    id: "ruta-cuesta-lipan",
    slug: "cuesta-de-lipan",
    titulo: "Cuesta de Lipán (RN 52)",
    provincia: "Jujuy",
    region: "Noroeste",
    km: 132,
    tipo_piso: "Asfalto",
    mejor_epoca: "Mayo a Octubre",
    estaciones_clave: [
      "YPF Purmamarca",
      "YPF Susques (post-Salinas Grandes)",
    ],
    senal_celular: "Sin señal en tramos",
    dificultad: "Exigente",
    punto_encuentro_sugerido: "Acceso a Purmamarca, RN 9 y RN 52",
    descripcion_editorial:
      "Caracoles cerrados que trepan hasta los 4.170 msnm con vistas directas a las Salinas Grandes. Requiere atención a la altura y a los frenos en descenso.",
    imagen_portada: "/images/rutas/cuesta-lipan.jpg",
    coords: { lat: -23.7, lon: -65.65 },
  },
];

export const PROVINCIAS_RUTAS = ["Todas", ...Array.from(new Set(RUTAS.map((r) => r.provincia)))];
export const DIFICULTADES_RUTAS: Array<"Todas" | DificultadRuta> = [
  "Todas",
  "Fácil",
  "Intermedia",
  "Exigente",
];

export function findRutaBySlug(slug?: string | null): Ruta | undefined {
  if (!slug) return undefined;
  return RUTAS.find((r) => r.slug === slug);
}

export const PROVINCE_COORDS: Record<string, { lat: number; lon: number }> = {
  Mendoza: { lat: -32.89, lon: -68.84 },
  Salta: { lat: -24.78, lon: -65.42 },
  "Buenos Aires": { lat: -38.14, lon: -61.8 },
  Neuquén: { lat: -40.76, lon: -71.64 },
  Córdoba: { lat: -31.42, lon: -64.18 },
  Jujuy: { lat: -23.74, lon: -65.5 },
  "Río Negro": { lat: -41.13, lon: -71.31 },
  "Santa Cruz": { lat: -49.33, lon: -72.89 },
  Tucumán: { lat: -26.82, lon: -65.2 },
};
