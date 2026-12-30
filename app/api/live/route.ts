import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { startLiveSession } from "@/lib/live";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Iniciá sesión para activar el modo en vivo." }, { status: 401 });
    const body = await request.json().catch(() => ({})) as Record<string, unknown>;
    if (body.title !== undefined && typeof body.title !== "string") return NextResponse.json({ error: "El nombre de la rodada no es válido." }, { status: 400 });
    const session = await startLiveSession(user, body.title as string | undefined);
    return NextResponse.json({ session }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("RUTARG live session start failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos iniciar el modo en vivo. Revisá la configuración e intentá otra vez." }, { status: 503 });
  }
}
