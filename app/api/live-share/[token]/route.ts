import { NextResponse } from "next/server";
import { getSharedLiveSession } from "@/lib/live";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const session = await getSharedLiveSession(token);
    if (!session) return NextResponse.json({ error: "No encontramos ese enlace de ubicación." }, { status: 404, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ session }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("RUTARG shared live lookup failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos actualizar la ubicación." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
