"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient, getUserId } from "@/lib/supabase/server";
import { CUISINES, TASTES, UUID_RE } from "@/lib/recipes";
import { BUCKET, isOwnImagePath } from "@/lib/images";

export type FormState = { error?: string } | undefined;

function str(fd: FormData, key: string, max = 10000) {
  const v = String(fd.get(key) ?? "").trim();
  return v ? v.slice(0, max) : null;
}

function readRecipe(fd: FormData, userId: string) {
  const durationRaw = Number(fd.get("duration_minutes"));
  const cuisine = str(fd, "cuisine");
  const taste = str(fd, "taste");
  const imagePath = str(fd, "image_path", 300);
  const photoPath = str(fd, "recipe_photo_path", 300);
  return {
    title: str(fd, "title", 200),
    description: str(fd, "description", 1000),
    ingredients: str(fd, "ingredients"),
    instructions: str(fd, "instructions"),
    duration_minutes: Number.isInteger(durationRaw) && durationRaw > 0 && durationRaw <= 1440 ? durationRaw : null,
    cuisine: CUISINES.includes(cuisine as never) ? cuisine : null,
    taste: TASTES.includes(taste as never) ? taste : null,
    image_path: isOwnImagePath(imagePath, userId) ? imagePath : null,
    recipe_photo_path: isOwnImagePath(photoPath, userId) ? photoPath : null,
  };
}

function bookIds(fd: FormData) {
  return fd.getAll("books").map(String).filter((id) => UUID_RE.test(id));
}

export async function createRecipe(_prev: FormState, fd: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const values = readRecipe(fd, userId);
  if (!values.title) return { error: "Bitte gib einen Namen für das Gericht ein." };

  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").insert(values).select("id").single();
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  const books = bookIds(fd);
  if (books.length) {
    await supabase.from("book_recipes").insert(books.map((book_id) => ({ book_id, recipe_id: data.id })));
  }
  revalidatePath("/rezepte");
  redirect(`/rezepte/${data.id}`);
}

export async function updateRecipe(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  if (!UUID_RE.test(id)) return { error: "Unbekanntes Rezept." };
  const values = readRecipe(fd, userId);
  if (!values.title) return { error: "Bitte gib einen Namen für das Gericht ein." };

  const supabase = await createClient();
  const { data: old } = await supabase
    .from("recipes")
    .select("image_path, recipe_photo_path")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (!old) return { error: "Du kannst nur deine eigenen Rezepte bearbeiten." };

  const { error } = await supabase
    .from("recipes")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  // Ersetzte Fotos aus dem Speicher löschen
  const stale = [old.image_path, old.recipe_photo_path].filter(
    (p): p is string => !!p && p !== values.image_path && p !== values.recipe_photo_path,
  );
  if (stale.length) await supabase.storage.from(BUCKET).remove(stale);

  revalidatePath("/rezepte");
  redirect(`/rezepte/${id}`);
}

export async function deleteRecipe(id: string) {
  const userId = await getUserId();
  if (!userId || !UUID_RE.test(id)) return;
  const supabase = await createClient();
  const { data } = await supabase
    .from("recipes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("image_path, recipe_photo_path")
    .maybeSingle();
  const files = [data?.image_path, data?.recipe_photo_path].filter((p): p is string => !!p);
  if (files.length) await supabase.storage.from(BUCKET).remove(files);
  revalidatePath("/rezepte");
  redirect("/rezepte");
}

export async function addToBook(recipeId: string, fd: FormData) {
  const bookId = String(fd.get("book") ?? "");
  if (!UUID_RE.test(recipeId) || !UUID_RE.test(bookId)) return;
  const supabase = await createClient();
  await supabase.from("book_recipes").upsert({ book_id: bookId, recipe_id: recipeId }, { ignoreDuplicates: true });
  revalidatePath(`/rezepte/${recipeId}`);
}

export async function removeFromBook(recipeId: string, bookId: string) {
  if (!UUID_RE.test(recipeId) || !UUID_RE.test(bookId)) return;
  const supabase = await createClient();
  await supabase.from("book_recipes").delete().eq("book_id", bookId).eq("recipe_id", recipeId);
  revalidatePath(`/rezepte/${recipeId}`);
  revalidatePath(`/buecher/${bookId}`);
}
