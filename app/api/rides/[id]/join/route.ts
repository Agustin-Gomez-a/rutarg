import { NextResponse } from "next/server";
import { getCurrentUser, joinRide } from "@/lib/auth";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Iniciá sesión para anotarte." }, { status: 401 });
    const { id } = await params;
    const result = await joinRide(id, user.id);
    if (result.missing) return NextResponse.json({ error: "No encontramos esa salida." }, { status: 404 });
    if (result.full) return NextResponse.json({ error: "Se alcanzó el cupo de esta salida." }, { status: 409 });
    return NextResponse.json({ joined: true, alreadyJoined: result.alreadyJoined });
  } catch (error) {
    console.error("RUTARG ride signup failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos guardar tu inscripción. Intentá otra vez." }, { status: 503 });
  }
}
