import Link from "next/link";
import { filtersToQuery, parseFilters } from "@/lib/recipes";
import { getSuggestion } from "@/lib/random";
import { getVisibleBooks } from "@/lib/books";
import { signImages } from "@/lib/images";
import { recipeSearchUrl } from "@/lib/dishes";
import { FilterFields, SourcePicker } from "@/components/FilterForm";
import { RecipeMeta } from "@/components/RecipeCard";

export default async function RandomPage({ searchParams }: PageProps<"/zufall">) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const exclude = typeof sp.ausser === "string" ? sp.ausser.slice(0, 200) : undefined;
  const [{ suggestion, error }, books] = await Promise.all([getSuggestion(filters, exclude), getVisibleBooks()]);
  const recipe = suggestion?.kind === "recipe" ? suggestion.recipe : null;
  const dish = suggestion?.kind === "dish" ? suggestion.dish : null;
  const images = await signImages([recipe?.image_path]);
  const img = recipe?.image_path ? images.get(recipe.image_path) : undefined;

  const saveAsRecipe = dish
    ? `/rezepte/neu?${new URLSearchParams({
        titel: dish.name,
        kueche: dish.cuisine,
        geschmack: dish.taste,
        dauer: String(dish.minutes),
      })}`
    : "";

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      {error && <p className="text-red-500">Fehler beim Laden deiner Rezepte: {error}</p>}

      {recipe && (
        <div className="card w-full max-w-xl overflow-hidden">
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" className="aspect-[16/10] w-full object-cover" />
          )}
          <div className="flex flex-col items-center gap-4 p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Heute gibt es · aus deinen Rezepten</p>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{recipe.title}</h1>
            {recipe.description && <p className="text-muted">{recipe.description}</p>}
            <RecipeMeta recipe={recipe} />
            <Link href={`/rezepte/${recipe.id}`} className="btn btn-primary mt-2">Zum Rezept →</Link>
          </div>
        </div>
      )}

      {dish && (
        <div className="card flex w-full max-w-xl flex-col items-center gap-4 p-8">
          <div className="text-7xl">{dish.emoji}</div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Heute gibt es · Gerichtsidee</p>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{dish.name}</h1>
          <RecipeMeta recipe={{ duration_minutes: dish.minutes, cuisine: dish.cuisine, taste: dish.taste }} />
          <p className="text-sm text-muted">Dafür ist noch kein Rezept gespeichert. Die Kochdauer ist ein grober Richtwert.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <a href={recipeSearchUrl(dish.name)} target="_blank" rel="noreferrer" className="btn btn-primary">
              🔎 Rezept im Netz suchen
            </a>
            <Link href={saveAsRecipe} className="btn btn-ghost">➕ Als eigenes Rezept speichern</Link>
          </div>
        </div>
      )}

      {!suggestion && !error && (
        <div className="card flex max-w-xl flex-col gap-2 p-8">
          <div className="text-4xl">🤷</div>
          <h1 className="text-2xl font-bold">Nichts Passendes gefunden</h1>
          <p className="text-muted">
            Lockere die Filter, wähle „✨ Alles“ oder{" "}
            <Link href="/rezepte/neu" className="text-brand underline">leg ein neues Rezept an</Link>.
          </p>
        </div>
      )}

      <form action="/zufall" className="flex w-full max-w-2xl flex-col items-center gap-4">
        <SourcePicker value={filters.source} />
        <FilterFields filters={filters} books={books} />
        {suggestion && (
          <input type="hidden" name="ausser" value={recipe ? recipe.id : (dish?.name ?? "")} />
        )}
        <button className="btn btn-ghost">🎲 Noch ein Vorschlag</button>
      </form>
      <Link href={`/rezepte${filtersToQuery({ ...filters, source: undefined })}`} className="text-sm text-muted hover:underline">
        Alle passenden eigenen Rezepte ansehen
      </Link>
    </div>
  );
}
