import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { stopLiveSession } from "@/lib/live";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Iniciá sesión para finalizar la rodada." }, { status: 401 });
    const { id } = await params;
    const stopped = await stopLiveSession(id, user.id);
    return NextResponse.json({ stopped }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("RUTARG live session stop failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos finalizar la rodada. Intentá otra vez." }, { status: 503 });
  }
}
