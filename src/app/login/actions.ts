"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string; n?: number } | undefined;

function creds(fd: FormData) {
  return {
    email: String(fd.get("email") ?? "").trim().slice(0, 320),
    password: String(fd.get("password") ?? ""),
  };
}

function token(fd: FormData) {
  const t = fd.get("cf-turnstile-response");
  return typeof t === "string" && t ? t : undefined;
}

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

// Zähler, damit das Formular (inkl. Spam-Schutz) nach jedem Versuch neu startet
const next = (prev: AuthState) => (prev?.n ?? 0) + 1;

export async function signIn(prev: AuthState, fd: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ ...creds(fd), options: { captchaToken: token(fd) } });
  if (error) {
    const captcha = /captcha/i.test(error.message);
    return {
      n: next(prev),
      error: captcha
        ? "Die Spam-Prüfung ist fehlgeschlagen. Bitte versuch es noch einmal."
        : "Anmeldung fehlgeschlagen. E-Mail und Passwort prüfen (und ggf. die Bestätigungs-Mail anklicken).",
    };
  }
  redirect("/");
}

export async function signUp(prev: AuthState, fd: FormData): Promise<AuthState> {
  const { email, password } = creds(fd);
  const done = {
    n: next(prev),
    message: "Fast geschafft! Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, um dein Konto zu bestätigen.",
  };
  // Verstecktes Feld: Menschen sehen es nicht, Bots füllen es aus
  if (String(fd.get("website") ?? "")) return done;
  if (fd.get("accept") !== "on")
    return { n: next(prev), error: "Bitte bestätige die Nutzungsbedingungen, die Datenschutzerklärung und das Mindestalter." };
  if (password.length < 8) return { n: next(prev), error: "Das Passwort braucht mindestens 8 Zeichen." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback`,
      captchaToken: token(fd),
      data: { terms_accepted_at: new Date().toISOString() },
    },
  });
  if (error) return { n: next(prev), error: `Registrierung fehlgeschlagen: ${error.message}` };
  if (data.session) redirect("/");
  return done;
}

export async function requestPasswordReset(prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim().slice(0, 320);
  if (!email) return { n: next(prev), error: "Bitte gib deine E-Mail-Adresse ein." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origin()}/auth/callback?next=/passwort-neu`,
    captchaToken: token(fd),
  });
  if (error && /captcha/i.test(error.message))
    return { n: next(prev), error: "Die Spam-Prüfung ist fehlgeschlagen. Bitte versuch es noch einmal." };
  if (error && /rate|limit|seconds/i.test(error.message))
    return { n: next(prev), error: "Zu viele Versuche. Bitte warte ein paar Minuten." };
  // Immer dieselbe Antwort, damit niemand herausfinden kann, welche Adressen registriert sind
  return {
    n: next(prev),
    message: "Falls es ein Konto mit dieser Adresse gibt, haben wir dir einen Link zum Zurücksetzen geschickt.",
  };
}
