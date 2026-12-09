import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { applyFilters, filtersToQuery, parseFilters, type Recipe } from "@/lib/recipes";
import { FilterFields } from "@/components/FilterForm";
import { RecipeCard } from "@/components/RecipeCard";

export default async function LibraryPage({ searchParams }: PageProps<"/rezepte">) {
  const filters = parseFilters(await searchParams);
  const supabase = await createClient();
  const { data, error } = await applyFilters(supabase.from("recipes").select("*"), filters)
    .order("created_at", { ascending: false })
    .limit(200);
  const recipes = (data ?? []) as Recipe[];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Rezept-Bibliothek</h1>
        <div className="flex gap-2">
          <Link href={`/zufall${filtersToQuery(filters)}`} className="rounded-full border border-orange-600 px-4 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950">
            🎲 Zufall
          </Link>
          <Link href="/rezepte/neu" className="rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700">
            + Neues Rezept
          </Link>
        </div>
      </div>
      <form className="flex flex-wrap items-center gap-3">
        <FilterFields filters={filters} withSearch />
        <button className="rounded-lg bg-stone-800 px-4 py-2 text-sm text-white hover:bg-stone-700 dark:bg-stone-200 dark:text-stone-900">Filtern</button>
      </form>
      {error && <p className="text-red-600">Fehler beim Laden: {error.message}</p>}
      {!error && recipes.length === 0 && (
        <p className="text-stone-600 dark:text-stone-400">
          Noch keine passenden Rezepte. <Link href="/rezepte/neu" className="text-orange-600 underline">Leg das erste an!</Link>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r) => (
          <RecipeCard key={r.id} recipe={r} />
        ))}
      </div>
    </div>
  );
}
