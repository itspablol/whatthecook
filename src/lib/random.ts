import "server-only";
import { createClient } from "@/lib/supabase/server";
import { applyFilters, recipeColumns, type Filters, type Recipe } from "@/lib/recipes";

// Holt die IDs aller passenden Rezepte und wählt zufällig eins aus.
// "exclude" verhindert, dass direkt zweimal dasselbe Rezept kommt.
export async function getRandomRecipe(filters: Filters, exclude?: string) {
  const supabase = await createClient();
  const { data: ids, error } = await applyFilters(
    supabase.from("recipes").select(recipeColumns(filters, "id")),
    filters,
  ).limit(5000);
  if (error) return { recipe: null, error: error.message };

  let pool = (ids ?? []) as unknown as { id: string }[];
  if (exclude && pool.length > 1) pool = pool.filter((r) => r.id !== exclude);
  if (!pool.length) return { recipe: null, error: null };

  const pick = pool[Math.floor(Math.random() * pool.length)];
  const { data } = await supabase.from("recipes").select("*").eq("id", pick.id).single();
  return { recipe: data as Recipe | null, error: null };
}
