import "server-only";

import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import {
  RUTAS,
  type Coordenadas,
  type DificultadRuta,
  type EstadoRuta,
  type RegionRuta,
  type Ruta,
  type SenalCelular,
  type TipoPiso,
} from "@/data/rutas";

type DbRutaRow = {
  id: string;
  slug: string;
  titulo: string;
  provincia: string;
  region: RegionRuta;
  km: number;
  tipo_piso: TipoPiso;
  nota_piso: string | null;
  mejor_epoca: string;
  estaciones_clave: string[] | string;
  senal_celular: SenalCelular;
  dificultad: DificultadRuta;
  punto_encuentro_sugerido: string;
  descripcion_editorial: string;
  imagen_portada: string;
  origen_coordenadas: Coordenadas | string | null;
  destino_coordenadas: Coordenadas | string | null;
  estado: EstadoRuta;
  created_by_user_id: string | null;
};

function parseJson<T>(value: T | string | null, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value;
}

function mapRutaRow(row: DbRutaRow): Ruta {
  const estaciones = parseJson<string[]>(row.estaciones_clave, []);
  const origen = parseJson<Coordenadas | null>(row.origen_coordenadas, null) ?? undefined;
  const destino = parseJson<Coordenadas | null>(row.destino_coordenadas, null) ?? undefined;
  return {
    id: row.id,
    slug: row.slug,
    titulo: row.titulo,
    provincia: row.provincia,
    region: row.region,
    km: Number(row.km),
    tipo_piso: row.tipo_piso,
    nota_piso: row.nota_piso ?? undefined,
    mejor_epoca: row.mejor_epoca,
    estaciones_clave: Array.isArray(estaciones) ? estaciones : [],
    senal_celular: row.senal_celular,
    dificultad: row.dificultad,
    punto_encuentro_sugerido: row.punto_encuentro_sugerido,
    descripcion_editorial: row.descripcion_editorial,
    imagen_portada: row.imagen_portada,
    origen_coordenadas: origen,
    destino_coordenadas: destino,
    estado: row.estado,
    created_by_user_id: row.created_by_user_id,
  };
}

export async function listRutas(userId?: string | null): Promise<Ruta[]> {
  if (!process.env.DATABASE_URL) return RUTAS;
  try {
    const sql = getDb();
    const rows = userId
      ? await sql`
          SELECT * FROM rutas
          WHERE estado = 'publicada' OR created_by_user_id = ${userId}
          ORDER BY (created_by_user_id = ${userId}) DESC NULLS LAST, region ASC, provincia ASC, titulo ASC
        `
      : await sql`
          SELECT * FROM rutas
          WHERE estado = 'publicada'
          ORDER BY region ASC, provincia ASC, titulo ASC
        `;
    const list = (rows as unknown as DbRutaRow[]).map(mapRutaRow);
    return list.length > 0 ? list : RUTAS;
  } catch {
    return RUTAS;
  }
}

export async function findRutaInDb(slug?: string | null, userId?: string | null): Promise<Ruta | undefined> {
  if (!slug) return undefined;
  if (!process.env.DATABASE_URL) return RUTAS.find((r) => r.slug === slug);
  try {
    const rows = await getDb()`
      SELECT * FROM rutas
      WHERE slug = ${slug}
        AND (estado = 'publicada' OR created_by_user_id = ${userId ?? ""})
      LIMIT 1
    `;
    if (rows[0]) return mapRutaRow(rows[0] as unknown as DbRutaRow);
  } catch {
    // fallback below
  }
  return RUTAS.find((r) => r.slug === slug);
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 56);
}

export async function createCustomRuta(
  userId: string | null,
  input: Omit<Ruta, "id" | "slug" | "estado" | "created_by_user_id"> & { slugBase?: string }
): Promise<Ruta> {
  const base = slugify(input.slugBase || input.titulo) || "ruta";
  const slug = `${base}-${randomUUID().slice(0, 5)}`;
  const id = `ruta-${randomUUID()}`;
  const estado: EstadoRuta = "pendiente";

  if (!process.env.DATABASE_URL) {
    return {
      ...input,
      id,
      slug,
      estado,
      created_by_user_id: userId,
    };
  }

  const rows = await getDb()`
    INSERT INTO rutas (
      id, slug, titulo, provincia, region, km, tipo_piso, nota_piso,
      mejor_epoca, estaciones_clave, senal_celular, dificultad,
      punto_encuentro_sugerido, descripcion_editorial, imagen_portada,
      origen_coordenadas, destino_coordenadas, estado, created_by_user_id
    ) VALUES (
      ${id},
      ${slug},
      ${input.titulo},
      ${input.provincia},
      ${input.region},
      ${input.km},
      ${input.tipo_piso},
      ${input.nota_piso ?? null},
      ${input.mejor_epoca},
      ${JSON.stringify(input.estaciones_clave)}::jsonb,
      ${input.senal_celular},
      ${input.dificultad},
      ${input.punto_encuentro_sugerido},
      ${input.descripcion_editorial},
      ${input.imagen_portada},
      ${input.origen_coordenadas ? JSON.stringify(input.origen_coordenadas) : null}::jsonb,
      ${input.destino_coordenadas ? JSON.stringify(input.destino_coordenadas) : null}::jsonb,
      ${estado},
      ${userId}
    )
    RETURNING *
  `;
  return mapRutaRow(rows[0] as unknown as DbRutaRow);
}
