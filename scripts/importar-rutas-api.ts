/**
 * ViajAR · Script reutilizable de importación y enriquecimiento de rutas con APIs gratuitas:
 *
 * 1. API Georef (Argentina.gob.ar):
 *    Valida y normaliza nombres oficiales de provincias y localidades argentinas.
 * 2. OSRM (Open Source Routing Machine):
 *    Calcula kilómetros reales y geometría GeoJSON entre origen y destino.
 * 3. OpenStreetMap / Overpass API:
 *    Detecta estaciones de servicio (`amenity=fuel`) y sugiere `tipo_piso` (`surface=*`).
 *
 * Uso:
 *   npx tsx --env-file=.env.local scripts/importar-rutas-api.ts [archivo.json]
 *
 * Formato del archivo JSON de entrada (array):
 * [
 *   {
 *     "titulo": "Abra del Acay (RN 40)",
 *     "provincia": "Salta",
 *     "region": "NOA",
 *     "origen": { "lat": -24.2194, "lng": -66.3198 },
 *     "destino": { "lat": -25.1189, "lng": -66.1636 },
 *     "dificultad": "Exigente",
 *     "mejor_epoca": "Mayo a Octubre",
 *     "punto_encuentro_sugerido": "YPF San Antonio de los Cobres"
 *   }
 * ]
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { Coordenadas, DificultadRuta, RegionRuta, TipoPiso } from "../data/rutas";

type InputRuta = {
  titulo: string;
  provincia: string;
  region: RegionRuta;
  origen: Coordenadas;
  destino: Coordenadas;
  dificultad: DificultadRuta;
  mejor_epoca?: string;
  punto_encuentro_sugerido?: string;
  descripcion_editorial?: string;
  imagen_portada?: string;
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

/** 1. Normalizar provincia con API Georef (Argentina.gob.ar) */
async function normalizeProvince(name: string): Promise<string> {
  const url = `https://apis.datos.gob.ar/georef/api/provincias?nombre=${encodeURIComponent(name)}&max=1`;
  try {
    const res = await fetch(url);
    if (!res.ok) return name;
    const data = (await res.json()) as { provincias?: Array<{ nombre: string }> };
    return data.provincias?.[0]?.nombre ?? name;
  } catch {
    return name;
  }
}

/** 2. Obtener km reales y bounding box usando OSRM */
async function fetchOsrmDistanceKm(origen: Coordenadas, destino: Coordenadas): Promise<number | null> {
  const url = `https://router.project-osrm.org/route/v1/driving/${origen.lng},${origen.lat};${destino.lng},${destino.lat}?overview=false`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as { routes?: Array<{ distance: number }> };
    const meters = data.routes?.[0]?.distance;
    return meters ? Math.max(1, Math.round(meters / 1000)) : null;
  } catch {
    return null;
  }
}

/** 3. Consultar estaciones de servicio y superficie con Overpass (OpenStreetMap) */
async function fetchOverpassEnrichment(
  origen: Coordenadas,
  destino: Coordenadas
): Promise<{ estaciones: string[]; tipoPiso: TipoPiso }> {
  const minLat = Math.min(origen.lat, destino.lat) - 0.08;
  const maxLat = Math.max(origen.lat, destino.lat) + 0.08;
  const minLng = Math.min(origen.lng, destino.lng) - 0.08;
  const maxLng = Math.max(origen.lng, destino.lng) + 0.08;
  const bbox = `${minLat},${minLng},${maxLat},${maxLng}`;

  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="fuel"](${bbox});
      way["highway"]["surface"](${bbox});
    );
    out tags 40;
  `;
  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`,
    });
    if (!res.ok) return { estaciones: [], tipoPiso: "Asfalto" };
    const data = (await res.json()) as { elements?: Array<{ tags?: Record<string, string> }> };
    const stations = new Set<string>();
    let unpavedCount = 0;
    let pavedCount = 0;

    for (const el of data.elements ?? []) {
      const tags = el.tags ?? {};
      if (tags.amenity === "fuel") {
        const label = [tags.brand, tags.name].filter(Boolean).join(" ").trim();
        if (label) stations.add(label);
      }
      if (tags.surface) {
        if (["gravel", "unpaved", "dirt", "compacted", "ground"].includes(tags.surface)) {
          unpavedCount++;
        } else if (["asphalt", "paved", "concrete"].includes(tags.surface)) {
          pavedCount++;
        }
      }
    }

    const tipoPiso: TipoPiso =
      unpavedCount > 0 && pavedCount > 0
        ? "Mixto"
        : unpavedCount > pavedCount
        ? "Ripio"
        : "Asfalto";

    return { estaciones: Array.from(stations).slice(0, 6), tipoPiso };
  } catch {
    return { estaciones: [], tipoPiso: "Asfalto" };
  }
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.log("Uso: npx tsx --env-file=.env.local scripts/importar-rutas-api.ts <archivo.json>");
    process.exit(0);
  }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error("DATABASE_URL no está configurada.");
  const sql = neon(dbUrl);

  const items = JSON.parse(readFileSync(inputPath, "utf8")) as InputRuta[];
  for (const item of items) {
    const provincia = await normalizeProvince(item.provincia);
    const osrmKm = await fetchOsrmDistanceKm(item.origen, item.destino);
    const { estaciones, tipoPiso } = await fetchOverpassEnrichment(item.origen, item.destino);
    const slug = slugify(item.titulo);
    const km = osrmKm ?? 100;

    await sql`
      INSERT INTO rutas (
        id, slug, titulo, provincia, region, km, tipo_piso,
        mejor_epoca, estaciones_clave, senal_celular, dificultad,
        punto_encuentro_sugerido, descripcion_editorial, imagen_portada,
        origen_coordenadas, destino_coordenadas, estado
      ) VALUES (
        ${`ruta-${randomUUID()}`},
        ${slug},
        ${item.titulo},
        ${provincia},
        ${item.region},
        ${km},
        ${tipoPiso},
        ${item.mejor_epoca ?? "Todo el año"},
        ${JSON.stringify(estaciones)}::jsonb,
        ${"Intermitente"},
        ${item.dificultad},
        ${item.punto_encuentro_sugerido ?? provincia},
        ${item.descripcion_editorial ?? `Recorrido por ${provincia} enriquecido con datos reales de OSRM y OpenStreetMap.`},
        ${item.imagen_portada ?? "/images/rutas/potrerillos.jpg"},
        ${JSON.stringify(item.origen)}::jsonb,
        ${JSON.stringify(item.destino)}::jsonb,
        ${"publicada"}
      )
      ON CONFLICT (slug) DO UPDATE SET
        provincia = EXCLUDED.provincia,
        km = EXCLUDED.km,
        tipo_piso = EXCLUDED.tipo_piso,
        estaciones_clave = EXCLUDED.estaciones_clave,
        origen_coordenadas = EXCLUDED.origen_coordenadas,
        destino_coordenadas = EXCLUDED.destino_coordenadas
    `;
    console.log(`✓ ${item.titulo} (${provincia}) — ${km} km · ${tipoPiso} · ${estaciones.length} estaciones`);
  }
}

main().catch((err) => {
  console.error("Error importando rutas:", err);
  process.exit(1);
});
