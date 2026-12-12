"use server";

import { redirect } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { BUCKET } from "@/lib/images";

export type DeleteState = { error?: string } | undefined;

export async function deleteAccount(_prev: DeleteState, fd: FormData): Promise<DeleteState> {
  if (String(fd.get("confirm") ?? "").trim().toUpperCase() !== "LÖSCHEN") {
    return { error: "Bitte tippe LÖSCHEN in das Feld, um zu bestätigen." };
  }
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const supabase = await createClient();

  // 1. Alle eigenen Fotos aus dem Speicher entfernen
  for (let round = 0; round < 50; round++) {
    const { data: files, error } = await supabase.storage.from(BUCKET).list(userId, { limit: 100 });
    if (error) return { error: `Fotos konnten nicht gelöscht werden: ${error.message}` };
    if (!files?.length) break;
    const { error: rmError } = await supabase.storage.from(BUCKET).remove(files.map((f) => `${userId}/${f.name}`));
    if (rmError) return { error: `Fotos konnten nicht gelöscht werden: ${rmError.message}` };
  }

  // 2. Konto samt allen Daten löschen (Rezepte, Bücher, Freunde, Profil)
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: `Konto konnte nicht gelöscht werden: ${error.message}` };

  // 3. Abmelden (Sitzungs-Cookies entfernen)
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?geloescht=1");
}
