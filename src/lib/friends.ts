import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Profile = { id: string; username: string; display_name: string | null };

export function displayName(p: Pick<Profile, "username" | "display_name">) {
  return p.display_name || `@${p.username}`;
}

// Liefert Freunde, eingehende und ausgehende Anfragen.
export async function getFriendData(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("friendships").select("requester_id, addressee_id, status");
  const rows = data ?? [];
  const otherIds = [...new Set(rows.map((r) => (r.requester_id === userId ? r.addressee_id : r.requester_id)))];
  const { data: profiles } = otherIds.length
    ? await supabase.from("profiles").select("id, username, display_name").in("id", otherIds)
    : { data: [] };
  const byId = new Map(((profiles ?? []) as Profile[]).map((p) => [p.id, p]));
  const pick = (id: string) => byId.get(id) ?? { id, username: "unbekannt", display_name: null };

  return {
    friends: rows.filter((r) => r.status === "accepted").map((r) => pick(r.requester_id === userId ? r.addressee_id : r.requester_id)),
    incoming: rows.filter((r) => r.status === "pending" && r.addressee_id === userId).map((r) => pick(r.requester_id)),
    outgoing: rows.filter((r) => r.status === "pending" && r.requester_id === userId).map((r) => pick(r.addressee_id)),
  };
}
