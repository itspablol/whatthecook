import { redirect } from "next/navigation";
import { getUserId } from "@/lib/supabase/server";
import { getEditableBooks } from "@/lib/books";
import { RecipeForm } from "@/components/RecipeForm";
import { createRecipe } from "../actions";
import { parseFilters, type Recipe } from "@/lib/recipes";

export default async function NewRecipePage({ searchParams }: PageProps<"/rezepte/neu">) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const books = await getEditableBooks(userId);
  // Vorausfüllen, z. B. wenn eine Gerichtsidee übernommen wird
  const sp = await searchParams;
  const f = parseFilters(sp);
  const title = typeof sp.titel === "string" ? sp.titel.slice(0, 200) : "";
  const prefill = title
    ? ({ title, cuisine: f.cuisine ?? null, taste: f.taste ?? null, duration_minutes: f.maxDuration ?? null } as Recipe)
    : undefined;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold">Neues Rezept</h1>
      <div className="card p-6">
        <RecipeForm action={createRecipe} userId={userId} books={books} recipe={prefill} submitLabel="Rezept speichern" />
      </div>
    </div>
  );
}
