import { redirect } from "next/navigation";
import { getUserId } from "@/lib/supabase/server";
import { getEditableBooks } from "@/lib/books";
import { RecipeForm } from "@/components/RecipeForm";
import { createRecipe } from "../actions";

export default async function NewRecipePage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const books = await getEditableBooks(userId);
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold">Neues Rezept</h1>
      <div className="card p-6">
        <RecipeForm action={createRecipe} userId={userId} books={books} submitLabel="Rezept speichern" />
      </div>
    </div>
  );
}
