import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSessionToken, findOrCreateGoogleUser, sessionCookie } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const fwdHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const fwdProto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const liveOrigin = fwdHost ? `${fwdProto}://${fwdHost}` : url.origin;
  const origin = (process.env.NEXT_PUBLIC_APP_URL || liveOrigin).replace(/\/+$/, "");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  const jar = await cookies();
  const expectedState = jar.get("rutarg_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState || !clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) {
      return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
    }

    const tokens = (await tokenResponse.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
    }

    const userResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userResponse.ok) {
      return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
    }

    const profile = (await userResponse.json()) as { sub?: string; email?: string; name?: string };
    if (!profile.sub || !profile.email) {
      return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
    }

    const user = await findOrCreateGoogleUser({
      sub: profile.sub,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
    });

    const response = NextResponse.redirect(`${origin}/mi-garage`);
    response.cookies.set(sessionCookie.name, createSessionToken(user.id), sessionCookie.options);
    response.cookies.delete("rutarg_oauth_state");
    return response;
  } catch {
    return NextResponse.redirect(`${origin}/ingresar?error=google_auth_failed`);
  }
}
