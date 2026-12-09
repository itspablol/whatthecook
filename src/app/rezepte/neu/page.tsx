import { RecipeForm } from "./RecipeForm";

export default function NewRecipePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">Neues Rezept</h1>
      <RecipeForm />
    </div>
  );
}
