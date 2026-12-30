import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    return NextResponse.json({ user: await getCurrentUser() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("RUTARG session lookup failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos verificar la sesión." }, { status: 503 });
  }
}
