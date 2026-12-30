import { NextResponse } from "next/server";
import { authenticate, createSessionToken, sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body.username !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ error: "Ingresá tu usuario y contraseña." }, { status: 400 });
  }
  try {
    const user = await authenticate(body.username, body.password);
    if (!user) return NextResponse.json({ error: "El usuario o la contraseña no coinciden." }, { status: 401 });
    const response = NextResponse.json({ user });
    response.cookies.set(sessionCookie.name, createSessionToken(user.id), sessionCookie.options);
    return response;
  } catch (error) {
    console.error("RUTARG login failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "No pudimos conectar con el servicio de acceso. Revisá la configuración e intentá de nuevo." }, { status: 503 });
  }
}
