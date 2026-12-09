"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient, getUserId } from "@/lib/supabase/server";
import { UUID_RE } from "@/lib/recipes";

export type BookState = { error?: string; ok?: string } | undefined;

function text(fd: FormData, key: string, max: number) {
  const v = String(fd.get(key) ?? "").trim();
  return v ? v.slice(0, max) : null;
}

export async function createBook(_prev: BookState, fd: FormData): Promise<BookState> {
  const name = text(fd, "name", 100);
  if (!name) return { error: "Bitte gib einen Namen ein." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .insert({ name, description: text(fd, "description", 500) })
    .select("id")
    .single();
  if (error) return { error: `Anlegen fehlgeschlagen: ${error.message}` };
  redirect(`/buecher/${data.id}`);
}

export async function updateBook(id: string, _prev: BookState, fd: FormData): Promise<BookState> {
  const name = text(fd, "name", 100);
  if (!UUID_RE.test(id) || !name) return { error: "Bitte gib einen Namen ein." };
  const supabase = await createClient();
  const { error } = await supabase.from("books").update({ name, description: text(fd, "description", 500) }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/buecher/${id}`);
  return { ok: "Gespeichert." };
}

export async function deleteBook(id: string) {
  if (!UUID_RE.test(id)) return;
  const supabase = await createClient();
  await supabase.from("books").delete().eq("id", id);
  redirect("/buecher");
}

export async function addRecipesToBook(id: string, fd: FormData) {
  const recipeIds = fd.getAll("recipes").map(String).filter((r) => UUID_RE.test(r));
  if (!UUID_RE.test(id) || !recipeIds.length) return;
  const supabase = await createClient();
  await supabase
    .from("book_recipes")
    .upsert(recipeIds.map((recipe_id) => ({ book_id: id, recipe_id })), { ignoreDuplicates: true });
  revalidatePath(`/buecher/${id}`);
}

export async function shareBook(id: string, _prev: BookState, fd: FormData): Promise<BookState> {
  const friend = String(fd.get("friend") ?? "");
  const role = fd.get("role") === "editor" ? "editor" : "viewer";
  if (!UUID_RE.test(id) || !UUID_RE.test(friend)) return { error: "Bitte wähle eine:n Freund:in aus." };
  const supabase = await createClient();
  const { error } = await supabase.from("book_members").upsert({ book_id: id, user_id: friend, role });
  if (error) return { error: `Teilen fehlgeschlagen: ${error.message}` };
  revalidatePath(`/buecher/${id}`);
  return { ok: "Geteilt!" };
}

export async function setMemberRole(id: string, userId: string, role: "viewer" | "editor") {
  if (!UUID_RE.test(id) || !UUID_RE.test(userId)) return;
  const supabase = await createClient();
  await supabase.from("book_members").update({ role }).eq("book_id", id).eq("user_id", userId);
  revalidatePath(`/buecher/${id}`);
}

export async function removeMember(id: string, userId: string) {
  if (!UUID_RE.test(id) || !UUID_RE.test(userId)) return;
  const supabase = await createClient();
  await supabase.from("book_members").delete().eq("book_id", id).eq("user_id", userId);
  const me = await getUserId();
  if (me === userId) redirect("/buecher");
  revalidatePath(`/buecher/${id}`);
}
