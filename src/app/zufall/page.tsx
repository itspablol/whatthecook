import Link from "next/link";
import { filtersToQuery, parseFilters } from "@/lib/recipes";
import { getRandomRecipe } from "@/lib/random";
import { FilterFields } from "@/components/FilterForm";
import { RecipeMeta } from "@/components/RecipeCard";

export default async function RandomPage({ searchParams }: PageProps<"/zufall">) {
  const filters = parseFilters(await searchParams);
  const sp = await searchParams;
  const exclude = typeof sp.ausser === "string" ? sp.ausser : undefined;
  const { recipe, error } = await getRandomRecipe(filters, exclude);

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      {error && <p className="text-red-600">Fehler beim Laden: {error}</p>}
      {recipe ? (
        <div className="flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <p className="text-sm uppercase tracking-wide text-stone-500">Heute gibt es</p>
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
          {recipe.description && <p className="text-stone-600 dark:text-stone-400">{recipe.description}</p>}
          <RecipeMeta recipe={recipe} />
          <Link href={`/rezepte/${recipe.id}`} className="font-semibold text-orange-600 hover:underline">
            Zum Rezept →
          </Link>
        </div>
      ) : (
        !error && (
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">Kein passendes Rezept gefunden</h1>
            <p className="text-stone-600 dark:text-stone-400">
              Lockere die Filter oder <Link href="/rezepte/neu" className="text-orange-600 underline">leg ein neues Rezept an</Link>.
            </p>
          </div>
        )
      )}
      <form action="/zufall" className="flex w-full max-w-xl flex-col items-center gap-4">
        <FilterFields filters={filters} />
        {recipe && <input type="hidden" name="ausser" value={recipe.id} />}
        <button className="rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-orange-700 active:scale-95">
          🎲 Noch ein Vorschlag
        </button>
      </form>
      <Link href={`/rezepte${filtersToQuery(filters)}`} className="text-sm text-stone-500 hover:underline">
        Alle passenden Rezepte ansehen
      </Link>
    </div>
  );
}
