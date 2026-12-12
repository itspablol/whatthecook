import "server-only";
import { createClient } from "@/lib/supabase/server";
import { applyFilters, recipeColumns, type Filters, type Recipe } from "@/lib/recipes";
import { filterDishes, type Dish } from "@/lib/dishes";

export type Suggestion =
  | { kind: "recipe"; recipe: Recipe }
  | { kind: "dish"; dish: Dish }
  | null;

function pickOne<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

async function matchingRecipeIds(filters: Filters) {
  const supabase = await createClient();
  const { data, error } = await applyFilters(
    supabase.from("recipes").select(recipeColumns(filters, "id")),
    filters,
  ).limit(5000);
  return { ids: ((data ?? []) as unknown as { id: string }[]).map((r) => r.id), error: error?.message ?? null };
}

// Wählt einen Vorschlag: aus eigenen/geteilten Rezepten, aus allgemeinen Gerichtsideen oder aus beidem.
// "exclude" (Rezept-ID oder Gerichtsname) verhindert, dass direkt zweimal dasselbe kommt.
export async function getSuggestion(filters: Filters, exclude?: string): Promise<{ suggestion: Suggestion; error: string | null }> {
  const source = filters.book ? "meine" : (filters.source ?? "alle");

  let ids: string[] = [];
  let error: string | null = null;
  if (source !== "ideen") ({ ids, error } = await matchingRecipeIds(filters));
  let dishes = source !== "meine" ? filterDishes(filters) : [];

  if (exclude) {
    if (ids.length + dishes.length > 1) {
      ids = ids.filter((id) => id !== exclude);
      dishes = dishes.filter((d) => d.name !== exclude);
    }
  }

  // Bei "alle": halbe-halbe, damit eigene Rezepte nicht in der großen Ideenliste untergehen.
  const useRecipe = ids.length > 0 && (dishes.length === 0 || Math.random() < 0.5);
  if (useRecipe) {
    const supabase = await createClient();
    const { data } = await supabase.from("recipes").select("*").eq("id", pickOne(ids)).single();
    if (data) return { suggestion: { kind: "recipe", recipe: data as Recipe }, error };
  }
  if (dishes.length) return { suggestion: { kind: "dish", dish: pickOne(dishes) }, error };
  return { suggestion: null, error };
}
