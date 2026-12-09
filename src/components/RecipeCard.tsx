import Link from "next/link";
import type { Recipe } from "@/lib/recipes";

export function RecipeMeta({ recipe }: { recipe: Pick<Recipe, "duration_minutes" | "cuisine" | "taste"> }) {
  const parts = [
    recipe.duration_minutes ? `⏱️ ${recipe.duration_minutes} Min.` : null,
    recipe.cuisine,
    recipe.taste,
  ].filter(Boolean) as string[];
  if (!parts.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {parts.map((p) => (
        <span key={p} className="chip">
          {p}
        </span>
      ))}
    </div>
  );
}

export function RecipeCard({ recipe, imageUrl, mine }: { recipe: Recipe; imageUrl?: string; mine?: boolean }) {
  return (
    <Link
      href={`/rezepte/${recipe.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand hover:shadow-lg hover:shadow-brand/10"
    >
      <div className="aspect-[4/3] w-full bg-gradient-to-br from-brand/15 to-accent/15">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl opacity-60">🍽️</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold leading-snug group-hover:text-brand">{recipe.title}</h3>
        {recipe.description && <p className="line-clamp-2 text-sm text-muted">{recipe.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2">
          <RecipeMeta recipe={recipe} />
          {mine === false && <span className="text-xs text-muted">von Freund:in</span>}
        </div>
      </div>
    </Link>
  );
}
