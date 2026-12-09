import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Book } from "@/lib/recipes";

// Alle Bücher, die ich sehen darf (eigene + mit mir geteilte)
export async function getVisibleBooks(): Promise<Book[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("books").select("*").order("name");
  return (data ?? []) as Book[];
}

// Bücher, in die ich Rezepte legen darf (eigene + geteilte mit Bearbeiten-Recht)
export async function getEditableBooks(userId: string): Promise<Book[]> {
  const supabase = await createClient();
  const [{ data: books }, { data: memberships }] = await Promise.all([
    supabase.from("books").select("*").order("name"),
    supabase.from("book_members").select("book_id, role").eq("user_id", userId),
  ]);
  const editorOf = new Set((memberships ?? []).filter((m) => m.role === "editor").map((m) => m.book_id));
  return ((books ?? []) as Book[]).filter((b) => b.owner_id === userId || editorOf.has(b.id));
}
