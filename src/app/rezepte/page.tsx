import Link from "next/link";
import { createClient, getUserId } from "@/lib/supabase/server";
import { applyFilters, filtersToQuery, parseFilters, recipeColumns, type Recipe } from "@/lib/recipes";
import { getVisibleBooks } from "@/lib/books";
import { signImages } from "@/lib/images";
import { FilterFields } from "@/components/FilterForm";
import { RecipeCard } from "@/components/RecipeCard";

export default async function LibraryPage({ searchParams }: PageProps<"/rezepte">) {
  const filters = parseFilters(await searchParams);
  const supabase = await createClient();
  const [{ data, error }, books, userId] = await Promise.all([
    applyFilters(supabase.from("recipes").select(recipeColumns(filters)), filters)
      .order("created_at", { ascending: false })
      .limit(300),
    getVisibleBooks(),
    getUserId(),
  ]);
  const recipes = (data ?? []) as unknown as Recipe[];
  const images = await signImages(recipes.map((r) => r.image_path));
  const activeBook = books.find((b) => b.id === filters.book);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">{activeBook ? activeBook.name : "Rezepte"}</h1>
          <p className="text-sm text-muted">
            {activeBook ? "Rezepte aus diesem Buch" : "Deine eigenen Rezepte und die aus Büchern, die Freunde mit dir teilen."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/zufall${filtersToQuery(filters)}`} className="btn btn-ghost">🎲 Zufall</Link>
          <Link href="/rezepte/neu" className="btn btn-primary">+ Neues Rezept</Link>
        </div>
      </div>
      <form className="flex flex-wrap items-center gap-2">
        <FilterFields filters={filters} books={books} withSearch />
        <button className="btn btn-ghost">Filtern</button>
      </form>
      {error && <p className="text-red-500">Fehler beim Laden: {error.message}</p>}
      {!error && recipes.length === 0 && (
        <div className="card p-10 text-center text-muted">
          Hier ist noch nichts.{" "}
          <Link href="/rezepte/neu" className="font-semibold text-brand underline">Leg ein Rezept an!</Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r) => (
          <RecipeCard
            key={r.id}
            recipe={r}
            imageUrl={r.image_path ? images.get(r.image_path) : undefined}
            mine={r.user_id === userId}
          />
        ))}
      </div>
    </div>
  );
}
