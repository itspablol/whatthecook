import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/auth"];

function configProblem(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !key) return "Beide Umgebungsvariablen fehlen (NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).";
  if (!url) return "NEXT_PUBLIC_SUPABASE_URL fehlt.";
  if (!key) return "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY fehlt.";
  if (!/^https:\/\/[^/\s]+\.supabase\.co\/?$/.test(url))
    return "NEXT_PUBLIC_SUPABASE_URL hat das falsche Format. Erwartet: https://xyz.supabase.co (ohne Zusatz dahinter).";
  return null;
}

export async function proxy(request: NextRequest) {
  const problem = configProblem();
  if (problem) {
    return new NextResponse(
      `Einrichtungsfehler: ${problem}\n\nBitte in Vercel unter Settings -> Environment Variables prüfen und danach neu deployen (Deployments -> ... -> Redeploy).`,
      { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Erneuert die Sitzung, falls nötig, und prüft die Anmeldung.
  let loggedIn = false;
  try {
    const { data } = await supabase.auth.getClaims();
    loggedIn = Boolean(data?.claims?.sub);
  } catch (e) {
    console.error("Supabase-Anmeldeprüfung fehlgeschlagen", e);
  }
  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => path === p || path.startsWith(p + "/"));

  if (!loggedIn && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icon|apple-icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
