import Link from "next/link";
import { filtersToQuery, parseFilters } from "@/lib/recipes";
import { getRandomRecipe } from "@/lib/random";
import { getVisibleBooks } from "@/lib/books";
import { signImages } from "@/lib/images";
import { FilterFields } from "@/components/FilterForm";
import { RecipeMeta } from "@/components/RecipeCard";

export default async function RandomPage({ searchParams }: PageProps<"/zufall">) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const exclude = typeof sp.ausser === "string" ? sp.ausser : undefined;
  const [{ recipe, error }, books] = await Promise.all([getRandomRecipe(filters, exclude), getVisibleBooks()]);
  const images = await signImages([recipe?.image_path]);
  const img = recipe?.image_path ? images.get(recipe.image_path) : undefined;

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      {error && <p className="text-red-500">Fehler beim Laden: {error}</p>}
      {recipe ? (
        <div className="card w-full max-w-xl overflow-hidden">
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" className="aspect-[16/10] w-full object-cover" />
          )}
          <div className="flex flex-col items-center gap-4 p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Heute gibt es</p>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{recipe.title}</h1>
            {recipe.description && <p className="text-muted">{recipe.description}</p>}
            <RecipeMeta recipe={recipe} />
            <Link href={`/rezepte/${recipe.id}`} className="btn btn-primary mt-2">Zum Rezept →</Link>
          </div>
        </div>
      ) : (
        !error && (
          <div className="card flex max-w-xl flex-col gap-2 p-8">
            <div className="text-4xl">🤷</div>
            <h1 className="text-2xl font-bold">Kein passendes Rezept gefunden</h1>
            <p className="text-muted">
              Lockere die Filter oder{" "}
              <Link href="/rezepte/neu" className="text-brand underline">leg ein neues Rezept an</Link>.
            </p>
          </div>
        )
      )}
      <form action="/zufall" className="flex w-full max-w-2xl flex-col items-center gap-4">
        <FilterFields filters={filters} books={books} />
        {recipe && <input type="hidden" name="ausser" value={recipe.id} />}
        <button className="btn btn-ghost">🎲 Noch ein Vorschlag</button>
      </form>
      <Link href={`/rezepte${filtersToQuery(filters)}`} className="text-sm text-muted hover:underline">
        Alle passenden Rezepte ansehen
      </Link>
    </div>
  );
}
