import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { UUID_RE, type Recipe } from "@/lib/recipes";
import { signImages } from "@/lib/images";
import { RecipeForm } from "@/components/RecipeForm";
import { updateRecipe } from "../../actions";

export default async function EditRecipePage({ params }: PageProps<"/rezepte/[id]/bearbeiten">) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const userId = await getUserId();
  if (!userId) redirect("/login");

  const supabase = await createClient();
  const { data } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  const recipe = data as Recipe | null;
  if (!recipe) notFound();
  if (recipe.user_id !== userId) redirect(`/rezepte/${id}`);

  const images = await signImages([recipe.image_path, recipe.recipe_photo_path]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href={`/rezepte/${id}`} className="text-sm text-muted hover:underline">← Zurück zum Rezept</Link>
      <h1 className="text-3xl font-extrabold">Rezept bearbeiten</h1>
      <div className="card p-6">
        <RecipeForm
          action={updateRecipe.bind(null, id)}
          userId={userId}
          recipe={recipe}
          imageUrls={{
            image: recipe.image_path ? images.get(recipe.image_path) : undefined,
            photo: recipe.recipe_photo_path ? images.get(recipe.recipe_photo_path) : undefined,
          }}
          submitLabel="Änderungen speichern"
        />
      </div>
    </div>
  );
}
