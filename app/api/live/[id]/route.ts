import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { recordLiveLocation } from "@/lib/live";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Iniciá sesión para actualizar la ubicación." }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body.latitude !== "number" || typeof body.longitude !== "number" || (body.accuracyM !== null && typeof body.accuracyM !== "number")) {
    return NextResponse.json({ error: "La ubicación recibida no es válida." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const updated = await recordLiveLocation({ sessionId: id, userId: user.id, latitude: body.latitude, longitude: body.longitude, accuracyM: body.accuracyM });
    if (!updated) return NextResponse.json({ error: "Esta rodada ya terminó." }, { status: 409 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos guardar la ubicación.";
    const invalid = message.includes("ubicación recibida no es válida");
    if (!invalid) console.error("RUTARG live location update failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: invalid ? message : "No pudimos guardar la ubicación. Esperá un momento y probá otra vez." }, { status: invalid ? 400 : 503 });
  }
}
