/**
 * ViajAR · Seed inicial de rutas destacadas para Neon / PostgreSQL.
 * Ejecutar con: npx tsx --env-file=.env.local scripts/seed-rutas.ts
 */
import { neon } from "@neondatabase/serverless";
import { RUTAS } from "../data/rutas";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("Configurá DATABASE_URL en .env.local antes de ejecutar scripts/seed-rutas.ts.");
}

const sql = neon(url);

async function seedRutas() {
  for (const r of RUTAS) {
    await sql`
      INSERT INTO rutas (
        id, slug, titulo, provincia, region, km, tipo_piso, nota_piso,
        mejor_epoca, estaciones_clave, senal_celular, dificultad,
        punto_encuentro_sugerido, descripcion_editorial, imagen_portada,
        origen_coordenadas, destino_coordenadas, estado
      ) VALUES (
        ${r.id},
        ${r.slug},
        ${r.titulo},
        ${r.provincia},
        ${r.region},
        ${r.km},
        ${r.tipo_piso},
        ${r.nota_piso ?? null},
        ${r.mejor_epoca},
        ${JSON.stringify(r.estaciones_clave)}::jsonb,
        ${r.senal_celular},
        ${r.dificultad},
        ${r.punto_encuentro_sugerido},
        ${r.descripcion_editorial},
        ${r.imagen_portada},
        ${r.origen_coordenadas ? JSON.stringify(r.origen_coordenadas) : null}::jsonb,
        ${r.destino_coordenadas ? JSON.stringify(r.destino_coordenadas) : null}::jsonb,
        ${r.estado}
      )
      ON CONFLICT (slug) DO UPDATE SET
        titulo = EXCLUDED.titulo,
        provincia = EXCLUDED.provincia,
        region = EXCLUDED.region,
        km = EXCLUDED.km,
        tipo_piso = EXCLUDED.tipo_piso,
        nota_piso = EXCLUDED.nota_piso,
        mejor_epoca = EXCLUDED.mejor_epoca,
        estaciones_clave = EXCLUDED.estaciones_clave,
        senal_celular = EXCLUDED.senal_celular,
        dificultad = EXCLUDED.dificultad,
        punto_encuentro_sugerido = EXCLUDED.punto_encuentro_sugerido,
        descripcion_editorial = EXCLUDED.descripcion_editorial,
        imagen_portada = EXCLUDED.imagen_portada,
        origen_coordenadas = EXCLUDED.origen_coordenadas,
        destino_coordenadas = EXCLUDED.destino_coordenadas,
        estado = EXCLUDED.estado
    `;
  }
  console.log(`Rutas cargadas/actualizadas en NeonDB: ${RUTAS.length}`);
}

seedRutas().catch((err) => {
  console.error("Error al seedear rutas:", err);
  process.exit(1);
});
