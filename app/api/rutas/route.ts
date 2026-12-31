import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createCustomRuta, listRutas } from "@/lib/rutas-db";
import type { DificultadRuta, RegionRuta, SenalCelular, TipoPiso } from "@/data/rutas";

export async function GET() {
  const user = await getCurrentUser();
  const rutas = await listRutas(user?.id);
  return NextResponse.json({ rutas });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  try {
    const body = await request.json();
    const titulo = String(body.titulo ?? "").trim().slice(0, 120);
    const provincia = String(body.provincia ?? "").trim().slice(0, 60);
    const km = Math.max(1, Math.min(5000, Math.round(Number(body.km) || 0)));
    if (!titulo || !provincia || !km) {
      return NextResponse.json(
        { error: "Completá título, provincia y kilómetros." },
        { status: 400 }
      );
    }

    const allowedRegions: RegionRuta[] = ["NOA", "Cuyo", "Centro", "Patagonia", "Litoral"];
    const allowedPisos: TipoPiso[] = ["Asfalto", "Ripio", "Mixto"];
    const allowedSenal: SenalCelular[] = ["Buena", "Intermitente", "Sin señal en tramos"];
    const allowedDif: DificultadRuta[] = ["Fácil", "Intermedia", "Exigente"];

    const region: RegionRuta = allowedRegions.includes(body.region) ? body.region : "NOA";
    const tipo_piso: TipoPiso = allowedPisos.includes(body.tipo_piso) ? body.tipo_piso : "Asfalto";
    const senal_celular: SenalCelular = allowedSenal.includes(body.senal_celular)
      ? body.senal_celular
      : "Intermitente";
    const dificultad: DificultadRuta = allowedDif.includes(body.dificultad)
      ? body.dificultad
      : "Intermedia";

    const estacionesRaw = Array.isArray(body.estaciones_clave)
      ? body.estaciones_clave
      : String(body.estaciones_clave ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const parseCoords = (c: unknown) => {
      if (!c || typeof c !== "object") return undefined;
      const lat = Number((c as { lat?: unknown }).lat);
      const lng = Number((c as { lng?: unknown }).lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return undefined;
      return { lat, lng };
    };

    const ruta = await createCustomRuta(user?.id ?? null, {
      titulo,
      provincia,
      region,
      km,
      tipo_piso,
      nota_piso: body.nota_piso ? String(body.nota_piso).trim().slice(0, 200) : undefined,
      mejor_epoca: String(body.mejor_epoca ?? "Todo el año").trim().slice(0, 80),
      estaciones_clave: estacionesRaw.map(String).slice(0, 8),
      senal_celular,
      dificultad,
      punto_encuentro_sugerido: String(body.punto_encuentro_sugerido ?? provincia).trim().slice(0, 140),
      descripcion_editorial: String(body.descripcion_editorial ?? `Ruta propuesta en ${provincia}.`).trim().slice(0, 600),
      imagen_portada: String(body.imagen_portada || "/images/rutas/potrerillos.jpg"),
      origen_coordenadas: parseCoords(body.origen_coordenadas),
      destino_coordenadas: parseCoords(body.destino_coordenadas),
    });

    return NextResponse.json({ ruta, persisted: Boolean(process.env.DATABASE_URL) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No pudimos guardar la ruta." }, { status: 500 });
  }
}
