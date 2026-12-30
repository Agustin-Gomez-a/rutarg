import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createRide } from "@/lib/rides";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Iniciá sesión para publicar una salida." }, { status: 401 });
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (!body || ["title", "province", "date", "meetingPoint", "description", "difficulty"].some((key) => typeof body[key] !== "string") || typeof body.distanceKm !== "number" || (body.capacity !== undefined && typeof body.capacity !== "number")) {
      return NextResponse.json({ error: "Revisá los datos de la salida e intentá de nuevo." }, { status: 400 });
    }
    const ride = await createRide({
      title: body.title as string,
      province: body.province as string,
      date: body.date as string,
      distanceKm: body.distanceKm,
      meetingPoint: body.meetingPoint as string,
      description: body.description as string,
      difficulty: body.difficulty as string,
      capacity: body.capacity as number | undefined,
    }, user);
    return NextResponse.json({ ride }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos publicar la salida.";
    const validation = /El título|Ingresá una provincia|punto de encuentro|Elegí una fecha|distancia debe|Agregá una descripción|nivel de dificultad|cupo debe|requiere DATABASE_URL/.test(message);
    if (!validation) console.error("RUTARG ride creation failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: validation ? message : "No pudimos publicar la salida. Revisá la configuración e intentá de nuevo." }, { status: validation ? 400 : 503 });
  }
}
