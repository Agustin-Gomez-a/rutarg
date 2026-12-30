import { NextResponse } from "next/server";
import { createSessionToken, registerUser, sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || ["username", "password", "name", "city"].some((key) => typeof body[key] !== "string")) {
    return NextResponse.json({ error: "Completá usuario, nombre, ciudad y contraseña." }, { status: 400 });
  }
  try {
    const user = await registerUser({
      username: body.username as string,
      password: body.password as string,
      name: body.name as string,
      city: body.city as string,
      bikeModel: typeof body.bikeModel === "string" ? body.bikeModel : undefined,
    });
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(sessionCookie.name, createSessionToken(user.id), sessionCookie.options);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos crear la cuenta.";
    const duplicate = message.toLowerCase().includes("unique constraint") || message.toLowerCase().includes("ya está en uso");
    const validation = /Usá entre|Ingresá tu|La contraseña/.test(message);
    if (!duplicate && !validation) console.error("RUTARG signup failed", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: duplicate ? "Ese nombre de usuario ya está en uso." : validation ? message : "No pudimos crear la cuenta. Revisá la configuración e intentá de nuevo." }, { status: duplicate ? 409 : validation ? 400 : 503 });
  }
}
