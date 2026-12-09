"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUserId } from "@/lib/supabase/server";
import { UUID_RE } from "@/lib/recipes";

export type FriendState = { error?: string; ok?: string } | undefined;

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export async function sendRequest(_prev: FriendState, fd: FormData): Promise<FriendState> {
  const me = await getUserId();
  if (!me) return { error: "Bitte melde dich an." };
  const username = String(fd.get("username") ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!USERNAME_RE.test(username)) return { error: "Diesen Benutzernamen gibt es nicht." };

  const supabase = await createClient();
  const { data: other } = await supabase.from("profiles").select("id").eq("username", username).maybeSingle();
  if (!other) return { error: "Diesen Benutzernamen gibt es nicht." };
  if (other.id === me) return { error: "Das bist du selbst 🙂" };

  // Hat die Person mir schon eine Anfrage geschickt? Dann direkt annehmen.
  const { data: reverse } = await supabase
    .from("friendships")
    .select("status")
    .eq("requester_id", other.id)
    .eq("addressee_id", me)
    .maybeSingle();
  if (reverse) {
    if (reverse.status === "pending") {
      await supabase.from("friendships").update({ status: "accepted" }).eq("requester_id", other.id).eq("addressee_id", me);
    }
    revalidatePath("/freunde");
    return { ok: "Ihr seid jetzt befreundet!" };
  }

  const { error } = await supabase.from("friendships").insert({ requester_id: me, addressee_id: other.id });
  if (error?.code === "23505") return { ok: "Anfrage wurde bereits gesendet." };
  if (error) return { error: `Senden fehlgeschlagen: ${error.message}` };
  revalidatePath("/freunde");
  return { ok: "Anfrage gesendet! Sobald sie angenommen wird, seid ihr befreundet." };
}

export async function acceptRequest(requesterId: string) {
  const me = await getUserId();
  if (!me || !UUID_RE.test(requesterId)) return;
  const supabase = await createClient();
  await supabase.from("friendships").update({ status: "accepted" }).eq("requester_id", requesterId).eq("addressee_id", me);
  revalidatePath("/", "layout");
}

// Lehnt eine Anfrage ab, zieht sie zurück oder beendet eine Freundschaft.
export async function removeFriendship(otherId: string) {
  const me = await getUserId();
  if (!me || !UUID_RE.test(otherId)) return;
  const supabase = await createClient();
  await supabase
    .from("friendships")
    .delete()
    .or(`and(requester_id.eq.${me},addressee_id.eq.${otherId}),and(requester_id.eq.${otherId},addressee_id.eq.${me})`);
  revalidatePath("/", "layout");
}

export async function updateProfile(_prev: FriendState, fd: FormData): Promise<FriendState> {
  const me = await getUserId();
  if (!me) return { error: "Bitte melde dich an." };
  const username = String(fd.get("username") ?? "").trim().replace(/^@/, "").toLowerCase();
  const displayName = String(fd.get("display_name") ?? "").trim().slice(0, 50) || null;
  if (!USERNAME_RE.test(username))
    return { error: "Benutzername: 3–20 Zeichen, nur Kleinbuchstaben, Zahlen und _" };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ username, display_name: displayName }).eq("id", me);
  if (error?.code === "23505") return { error: "Dieser Benutzername ist schon vergeben." };
  if (error) return { error: error.message };
  revalidatePath("/freunde");
  return { ok: "Profil gespeichert." };
}
