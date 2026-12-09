"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string } | undefined;

function creds(fd: FormData) {
  return {
    email: String(fd.get("email") ?? "").trim(),
    password: String(fd.get("password") ?? ""),
  };
}

export async function signIn(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(creds(fd));
  if (error) return { error: "Anmeldung fehlgeschlagen. E-Mail und Passwort prüfen (und ggf. die Bestätigungs-Mail anklicken)." };
  redirect("/");
}

export async function signUp(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const { email, password } = creds(fd);
  if (password.length < 8) return { error: "Das Passwort braucht mindestens 8 Zeichen." };
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: `Registrierung fehlgeschlagen: ${error.message}` };
  if (data.session) redirect("/");
  return { message: "Fast geschafft! Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, um dein Konto zu bestätigen." };
}
