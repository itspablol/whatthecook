"use server";

import { createClient } from "@/lib/supabase/server";

export type PwState = { error?: string; ok?: string } | undefined;

export async function setNewPassword(_prev: PwState, fd: FormData): Promise<PwState> {
  const password = String(fd.get("password") ?? "");
  const repeat = String(fd.get("repeat") ?? "");
  if (password.length < 8) return { error: "Das Passwort braucht mindestens 8 Zeichen." };
  if (password !== repeat) return { error: "Die beiden Passwörter stimmen nicht überein." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === "same_password") return { error: "Das neue Passwort muss sich vom alten unterscheiden." };
  if (error) return { error: `Ändern fehlgeschlagen: ${error.message}` };
  return { ok: "Dein neues Passwort ist gespeichert." };
}
