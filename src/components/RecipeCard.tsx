import Link from "next/link";
import type { Recipe } from "@/lib/recipes";

export function RecipeMeta({ recipe }: { recipe: Pick<Recipe, "duration_minutes" | "cuisine" | "taste"> }) {
  const parts = [
    recipe.duration_minutes ? `${recipe.duration_minutes} Min.` : null,
    recipe.cuisine,
    recipe.taste,
  ].filter(Boolean);
  if (!parts.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {parts.map((p) => (
        <span key={p} className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-900 dark:bg-orange-950 dark:text-orange-200">
          {p}
        </span>
      ))}
    </div>
  );
}

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link
      href={`/rezepte/${recipe.id}`}
      className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-orange-400 hover:shadow dark:border-stone-800 dark:bg-stone-900"
    >
      <h3 className="font-semibold">{recipe.title}</h3>
      {recipe.description && <p className="line-clamp-2 text-sm text-stone-600 dark:text-stone-400">{recipe.description}</p>}
      <RecipeMeta recipe={recipe} />
    </Link>
  );
}
