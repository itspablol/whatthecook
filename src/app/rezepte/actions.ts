"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CUISINES, TASTES } from "@/lib/recipes";

export type FormState = { error?: string } | undefined;

function str(fd: FormData, key: string, max = 10000) {
  const v = String(fd.get(key) ?? "").trim();
  return v ? v.slice(0, max) : null;
}

export async function createRecipe(_prev: FormState, fd: FormData): Promise<FormState> {
  const title = str(fd, "title", 200);
  if (!title) return { error: "Bitte gib einen Namen für das Gericht ein." };

  const durationRaw = Number(fd.get("duration_minutes"));
  const duration = Number.isInteger(durationRaw) && durationRaw > 0 && durationRaw <= 1440 ? durationRaw : null;
  const cuisine = str(fd, "cuisine");
  const taste = str(fd, "taste");
  const imageUrl = str(fd, "image_url", 2000);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recipes")
    .insert({
      title,
      description: str(fd, "description", 1000),
      ingredients: str(fd, "ingredients"),
      instructions: str(fd, "instructions"),
      duration_minutes: duration,
      cuisine: CUISINES.includes(cuisine as never) ? cuisine : null,
      taste: TASTES.includes(taste as never) ? taste : null,
      image_url: imageUrl && /^https:\/\//.test(imageUrl) ? imageUrl : null,
    })
    .select("id")
    .single();

  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };
  revalidatePath("/rezepte");
  redirect(`/rezepte/${data.id}`);
}

export async function deleteRecipe(id: string) {
  const supabase = await createClient();
  // RLS sorgt dafür, dass nur eigene Rezepte gelöscht werden können.
  await supabase.from("recipes").delete().eq("id", id);
  revalidatePath("/rezepte");
  redirect("/rezepte");
}
