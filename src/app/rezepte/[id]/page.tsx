import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import type { Recipe } from "@/lib/recipes";
import { RecipeMeta } from "@/components/RecipeCard";
import { deleteRecipe } from "../actions";

const UUID = /^[0-9a-f-]{36}$/i;

export default async function RecipePage({ params }: PageProps<"/rezepte/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const [{ data }, userId] = await Promise.all([
    supabase.from("recipes").select("*").eq("id", id).maybeSingle(),
    getUserId(),
  ]);
  const recipe = data as Recipe | null;
  if (!recipe) notFound();
  const isOwner = recipe.user_id === userId;

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href="/rezepte" className="text-sm text-stone-500 hover:underline">← Zur Bibliothek</Link>
      {recipe.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={recipe.image_url} alt="" className="max-h-80 w-full rounded-2xl object-cover" />
      )}
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold">{recipe.title}</h1>
        {recipe.description && <p className="text-stone-600 dark:text-stone-400">{recipe.description}</p>}
        <RecipeMeta recipe={recipe} />
      </div>
      {recipe.ingredients && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Zutaten</h2>
          <ul className="list-disc pl-5">
            {recipe.ingredients.split("\n").filter((l) => l.trim()).map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </section>
      )}
      {recipe.instructions && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Zubereitung</h2>
          <p className="whitespace-pre-line">{recipe.instructions}</p>
        </section>
      )}
      {isOwner && (
        <form action={deleteRecipe.bind(null, recipe.id)}>
          <button className="text-sm text-red-600 hover:underline">Rezept löschen</button>
        </form>
      )}
    </article>
  );
}
