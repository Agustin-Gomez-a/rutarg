import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const reqUrl = new URL(request.url);
  const fwdHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const fwdProto = request.headers.get("x-forwarded-proto") || reqUrl.protocol.replace(":", "");
  const liveOrigin = fwdHost ? `${fwdProto}://${fwdHost}` : reqUrl.origin;
  const origin = (process.env.NEXT_PUBLIC_APP_URL || liveOrigin).replace(/\/+$/, "");

  if (!clientId) {
    return NextResponse.redirect(`${origin}/ingresar?error=google_not_configured`);
  }

  const state = randomUUID();
  const redirectUri = `${origin}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  response.cookies.set("rutarg_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return response;
}
