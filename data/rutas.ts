export type TipoPiso = "Asfalto" | "Ripio" | "Mixto";
export type SenalCelular = "Buena" | "Intermitente" | "Sin señal en tramos";
export type DificultadRuta = "Fácil" | "Intermedia" | "Exigente";
export type RegionRuta = "NOA" | "Cuyo" | "Centro" | "Patagonia" | "Litoral";
export type EstadoRuta = "publicada" | "pendiente";

export type Coordenadas = { lat: number; lng: number };

export type Ruta = {
  id: string;
  slug: string;
  titulo: string;
  provincia: string;
  region: RegionRuta;
  km: number;
  tipo_piso: TipoPiso;
  nota_piso?: string;
  mejor_epoca: string;
  estaciones_clave: string[];
  senal_celular: SenalCelular;
  dificultad: DificultadRuta;
  punto_encuentro_sugerido: string;
  descripcion_editorial: string;
  imagen_portada: string;
  origen_coordenadas?: Coordenadas;
  destino_coordenadas?: Coordenadas;
  estado: EstadoRuta;
  created_by_user_id?: string | null;
  // Backwards-friendly helper alias
  coords?: { lat: number; lon: number };
};

export const RUTAS: Ruta[] = [
  // NOA
  {
    id: "ruta-tafi-amaicha",
    slug: "rp-307-tafi-amaicha",
    titulo: "RP 307 — Tafí del Valle, El Infiernillo y Amaicha",
    provincia: "Tucumán",
    region: "NOA",
    km: 162,
    tipo_piso: "Asfalto",
    nota_piso: "108 km (SMT–Tafí) / 162 km total a Amaicha. Tramos deteriorados después de El Infiernillo y animales sueltos.",
    mejor_epoca: "Todo el año (precaución en invierno por frío/nieve)",
    estaciones_clave: [
      "YPF Acheral / Monteros",
      "YPF Tafí del Valle",
      "Estación Amaicha del Valle",
    ],
    senal_celular: "Intermitente",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "YPF Acheral, Tucumán",
    descripcion_editorial:
      "Ascenso clásico desde la yunga tucumana hasta los 3.042 msnm de El Infiernillo, bajando hacia los Valles Calchaquíes con vistas abiertas de montaña.",
    imagen_portada: "/images/rutas/tafi-del-valle.jpg",
    origen_coordenadas: { lat: -27.1149, lng: -65.4581 },
    destino_coordenadas: { lat: -26.5919, lng: -65.9194 },
    estado: "publicada",
    coords: { lat: -26.85, lon: -65.7 },
  },
  {
    id: "ruta-san-javier-raco",
    slug: "circuito-san-javier-raco",
    titulo: "San Javier, Raco y El Cadillal",
    provincia: "Tucumán",
    region: "NOA",
    km: 82,
    tipo_piso: "Asfalto",
    mejor_epoca: "Todo el año",
    estaciones_clave: ["YPF Yerba Buena", "YPF El Cadillal"],
    senal_celular: "Buena",
    dificultad: "Fácil",
    punto_encuentro_sugerido: "Rotonda de Yerba Buena (Av. Perón)",
    descripcion_editorial:
      "Circuito corto y trabado rodeado de selva montana, con miradores panorámicos y cierre ideal frente al espejo de agua de El Cadillal.",
    imagen_portada: "/images/rutas/el-cadillal.jpg",
    origen_coordenadas: { lat: -26.8169, lng: -65.3082 },
    destino_coordenadas: { lat: -26.6285, lng: -65.2072 },
    estado: "publicada",
    coords: { lat: -26.72, lon: -65.26 },
  },
  {
    id: "ruta-cafayate",
    slug: "rn-68-cafayate",
    titulo: "RN 68 — Quebrada de las Conchas a Cafayate",
    provincia: "Salta",
    region: "NOA",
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
    origen_coordenadas: { lat: -24.7883, lng: -65.4103 },
    destino_coordenadas: { lat: -26.0731, lng: -65.9761 },
    estado: "publicada",
    coords: { lat: -26.07, lon: -65.98 },
  },
  {
    id: "ruta-cuesta-lipan",
    slug: "cuesta-de-lipan",
    titulo: "Cuesta de Lipán (RN 52)",
    provincia: "Jujuy",
    region: "NOA",
    km: 132,
    tipo_piso: "Asfalto",
    mejor_epoca: "Mayo a Octubre",
    estaciones_clave: [
      "YPF Purmamarca",
      "YPF Susques (post-Salinas Grandes)",
    ],
    senal_celular: "Sin señal en tramos",
    dificultad: "Exigente",
    punto_encuentro_sugerido: "Acceso a Purmamarca (RN 9 y RN 52)",
    descripcion_editorial:
      "Caracoles cerrados que trepan hasta los 4.170 msnm con vistas directas a las Salinas Grandes. Requiere atención a la altura y a los frenos en descenso.",
    imagen_portada: "/images/rutas/cuesta-lipan.jpg",
    origen_coordenadas: { lat: -23.7469, lng: -65.4981 },
    destino_coordenadas: { lat: -23.6001, lng: -65.8998 },
    estado: "publicada",
    coords: { lat: -23.7, lon: -65.65 },
  },
  {
    id: "ruta-cuesta-portezuelo",
    slug: "cuesta-del-portezuelo",
    titulo: "Cuesta del Portezuelo",
    provincia: "Catamarca",
    region: "NOA",
    km: 75,
    tipo_piso: "Asfalto",
    mejor_epoca: "Marzo a Noviembre",
    estaciones_clave: ["YPF San Fernando del Valle", "YPF Valle Viejo"],
    senal_celular: "Intermitente",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "Plaza 25 de Mayo, Catamarca",
    descripcion_editorial:
      "Curvas cerradas de balcón con vistas espectaculares al Valle Central y un descenso técnico ideal para disfrutar a ritmo parejo.",
    imagen_portada: "/images/rutas/portezuelo.jpg",
    origen_coordenadas: { lat: -28.4696, lng: -65.7795 },
    destino_coordenadas: { lat: -28.4586, lng: -65.5872 },
    estado: "publicada",
    coords: { lat: -28.46, lon: -65.68 },
  },

  // Cuyo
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
    origen_coordenadas: { lat: -32.9289, lng: -68.8444 },
    destino_coordenadas: { lat: -32.9565, lng: -69.1935 },
    estado: "publicada",
    coords: { lat: -32.98, lon: -69.18 },
  },
  {
    id: "ruta-cuesta-miranda",
    slug: "cuesta-de-miranda",
    titulo: "Cuesta de Miranda (RN 40)",
    provincia: "La Rioja",
    region: "Cuyo",
    km: 112,
    tipo_piso: "Asfalto",
    mejor_epoca: "Abril a Octubre",
    estaciones_clave: ["YPF Chilecito", "YPF Villa Unión"],
    senal_celular: "Sin señal en tramos",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "YPF Chilecito",
    descripcion_editorial:
      "Tramo legendario de la Ruta 40 entre paredes de roca roja y quebradas profundas. Asfalto en excelente estado para disfrutar cada curva.",
    imagen_portada: "/images/rutas/cuesta-miranda.jpg",
    origen_coordenadas: { lat: -29.162, lng: -67.4974 },
    destino_coordenadas: { lat: -29.3159, lng: -68.2266 },
    estado: "publicada",
    coords: { lat: -29.33, lon: -67.74 },
  },

  // Centro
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
    origen_coordenadas: { lat: -31.4241, lng: -64.4978 },
    destino_coordenadas: { lat: -31.7279, lng: -65.0044 },
    estado: "publicada",
    coords: { lat: -31.64, lon: -64.78 },
  },
  {
    id: "ruta-sierra-ventana",
    slug: "sierra-de-la-ventana",
    titulo: "Amanecer en Sierra de la Ventana (RP 76)",
    provincia: "Buenos Aires",
    region: "Centro",
    km: 156,
    tipo_piso: "Asfalto",
    mejor_epoca: "Septiembre a Mayo",
    estaciones_clave: ["YPF Tornquist", "YPF Sierra de la Ventana"],
    senal_celular: "Buena",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "YPF Ruta 76, Tornquist",
    descripcion_editorial:
      "Uno de los pocos caminos serranos del sur bonaerense: asfalto fluido, pendientes suaves y amaneceres dorados entre cerros.",
    imagen_portada: "/images/rutas/sierra-ventana.jpg",
    origen_coordenadas: { lat: -38.1008, lng: -62.2225 },
    destino_coordenadas: { lat: -38.1387, lng: -61.7972 },
    estado: "publicada",
    coords: { lat: -38.14, lon: -61.8 },
  },

  // Patagonia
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
    origen_coordenadas: { lat: -40.7617, lng: -71.6463 },
    destino_coordenadas: { lat: -40.1579, lng: -71.3534 },
    estado: "publicada",
    coords: { lat: -40.55, lon: -71.56 },
  },

  // Litoral
  {
    id: "ruta-mocona",
    slug: "ruta-de-la-selva-mocona",
    titulo: "Ruta de la Selva — Saltos del Moconá (RP 2)",
    provincia: "Misiones",
    region: "Litoral",
    km: 165,
    tipo_piso: "Asfalto",
    mejor_epoca: "Abril a Noviembre",
    estaciones_clave: ["YPF El Soberbio", "Shell San Vicente"],
    senal_celular: "Sin señal en tramos",
    dificultad: "Intermedia",
    punto_encuentro_sugerido: "YPF El Soberbio",
    descripcion_editorial:
      "Subidas y bajadas continuas bordeando el río Uruguay inmerso en selva misionera. Atención a la fauna y humedad sobre la calzada.",
    imagen_portada: "/images/rutas/mocona.jpg",
    origen_coordenadas: { lat: -27.2983, lng: -54.1989 },
    destino_coordenadas: { lat: -27.1525, lng: -53.8906 },
    estado: "publicada",
    coords: { lat: -27.15, lon: -53.89 },
  },
];

export const REGIONES_RUTAS: Array<"Todas" | RegionRuta> = [
  "Todas",
  "NOA",
  "Cuyo",
  "Centro",
  "Patagonia",
  "Litoral",
];

export const PROVINCIAS_RUTAS = [
  "Todas",
  ...Array.from(new Set(RUTAS.map((r) => r.provincia))).sort(),
];

export const DIFICULTADES_RUTAS: Array<"Todas" | DificultadRuta> = [
  "Todas",
  "Fácil",
  "Intermedia",
  "Exigente",
];

export function findRutaBySlug(slug?: string | null, extraRutas?: Ruta[]): Ruta | undefined {
  if (!slug) return undefined;
  return extraRutas?.find((r) => r.slug === slug) ?? RUTAS.find((r) => r.slug === slug);
}

export function buildGoogleMapsDirectionsUrl(ruta: Pick<Ruta, "origen_coordenadas" | "destino_coordenadas" | "punto_encuentro_sugerido" | "titulo" | "provincia">) {
  const origin = ruta.origen_coordenadas
    ? `${ruta.origen_coordenadas.lat},${ruta.origen_coordenadas.lng}`
    : `${ruta.punto_encuentro_sugerido}, ${ruta.provincia}, Argentina`;
  const destination = ruta.destino_coordenadas
    ? `${ruta.destino_coordenadas.lat},${ruta.destino_coordenadas.lng}`
    : `${ruta.titulo}, ${ruta.provincia}, Argentina`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
}

export const PROVINCE_COORDS: Record<string, { lat: number; lon: number }> = {
  Tucumán: { lat: -26.82, lon: -65.2 },
  Mendoza: { lat: -32.89, lon: -68.84 },
  Salta: { lat: -24.78, lon: -65.42 },
  Catamarca: { lat: -28.47, lon: -65.78 },
  "La Rioja": { lat: -29.41, lon: -66.85 },
  "Buenos Aires": { lat: -38.14, lon: -61.8 },
  Neuquén: { lat: -40.76, lon: -71.64 },
  Córdoba: { lat: -31.42, lon: -64.18 },
  Jujuy: { lat: -23.74, lon: -65.5 },
  Misiones: { lat: -27.29, lon: -54.2 },
  "Río Negro": { lat: -41.13, lon: -71.31 },
  "Santa Cruz": { lat: -49.33, lon: -72.89 },
};
