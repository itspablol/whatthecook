import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { UUID_RE, type Book, type Recipe } from "@/lib/recipes";
import { getEditableBooks } from "@/lib/books";
import { signImages } from "@/lib/images";
import { RecipeMeta } from "@/components/RecipeCard";
import { addToBook, deleteRecipe, removeFromBook } from "../actions";

export default async function RecipePage({ params }: PageProps<"/rezepte/[id]">) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const userId = await getUserId();
  if (!userId) notFound();

  const supabase = await createClient();
  const [{ data }, { data: inBooks }, editable] = await Promise.all([
    supabase.from("recipes").select("*").eq("id", id).maybeSingle(),
    supabase.from("book_recipes").select("book_id, books(id, name, owner_id)").eq("recipe_id", id),
    getEditableBooks(userId),
  ]);
  const recipe = data as Recipe | null;
  if (!recipe) notFound();
  const isOwner = recipe.user_id === userId;

  const { data: author } = isOwner
    ? { data: null }
    : await supabase.from("profiles").select("username, display_name").eq("id", recipe.user_id).maybeSingle();

  const images = await signImages([recipe.image_path, recipe.recipe_photo_path]);
  const dishUrl = recipe.image_path ? images.get(recipe.image_path) : undefined;
  const photoUrl = recipe.recipe_photo_path ? images.get(recipe.recipe_photo_path) : undefined;

  const books = ((inBooks ?? []) as unknown as { book_id: string; books: Pick<Book, "id" | "name" | "owner_id"> | null }[])
    .map((b) => b.books)
    .filter((b): b is Pick<Book, "id" | "name" | "owner_id"> => !!b);
  const editableIds = new Set(editable.map((b) => b.id));
  const addable = editable.filter((b) => !books.some((x) => x.id === b.id));

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <Link href="/rezepte" className="text-sm text-muted hover:underline">← Alle Rezepte</Link>
        {isOwner && (
          <Link href={`/rezepte/${recipe.id}/bearbeiten`} className="btn btn-ghost">✏️ Bearbeiten</Link>
        )}
      </div>

      {dishUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dishUrl} alt={recipe.title} className="max-h-[420px] w-full rounded-3xl object-cover shadow-lg shadow-brand/10" />
      )}

      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-extrabold leading-tight">{recipe.title}</h1>
        {recipe.description && <p className="text-lg text-muted">{recipe.description}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <RecipeMeta recipe={recipe} />
          {author && <span className="text-sm text-muted">von {author.display_name || `@${author.username}`}</span>}
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
        {recipe.ingredients && (
          <section className="card flex h-fit flex-col gap-3 p-5">
            <h2 className="text-xl font-bold">Zutaten</h2>
            <ul className="flex flex-col gap-1.5">
              {recipe.ingredients.split("\n").filter((l) => l.trim()).map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-accent">•</span>
                  {line}
                </li>
              ))}
            </ul>
          </section>
        )}
        {recipe.instructions && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-bold">Zubereitung</h2>
            <p className="whitespace-pre-line leading-relaxed">{recipe.instructions}</p>
          </section>
        )}
      </div>

      {photoUrl && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">Foto vom Rezept</h2>
          <a href={photoUrl} target="_blank" rel="noreferrer" title="In voller Größe öffnen">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="Foto vom Rezept" className="max-h-[600px] rounded-2xl border border-line object-contain" />
          </a>
        </section>
      )}

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-lg font-bold">📚 In Rezeptbüchern</h2>
        {books.length === 0 && <p className="text-sm text-muted">Noch in keinem Buch.</p>}
        <div className="flex flex-wrap gap-2">
          {books.map((b) => (
            <span key={b.id} className="flex items-center gap-1 rounded-full border border-line py-1 pl-3 pr-1 text-sm">
              <Link href={`/buecher/${b.id}`} className="hover:text-brand">{b.name}</Link>
              {editableIds.has(b.id) && (
                <form action={removeFromBook.bind(null, recipe.id, b.id)}>
                  <button title="Aus Buch entfernen" className="rounded-full px-2 text-muted hover:bg-soft hover:text-accent">×</button>
                </form>
              )}
            </span>
          ))}
        </div>
        {isOwner && addable.length > 0 && (
          <form action={addToBook.bind(null, recipe.id)} className="flex flex-wrap gap-2">
            <select name="book" className="field !w-auto" required defaultValue="">
              <option value="" disabled>Buch auswählen…</option>
              {addable.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <button className="btn btn-ghost">Hinzufügen</button>
          </form>
        )}
        {isOwner && editable.length === 0 && (
          <p className="text-sm text-muted">
            <Link href="/buecher" className="text-brand underline">Leg ein Rezeptbuch an</Link>, um Rezepte zu sortieren.
          </p>
        )}
      </section>

      {isOwner && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted hover:text-accent">Rezept löschen…</summary>
          <form action={deleteRecipe.bind(null, recipe.id)} className="mt-2 flex items-center gap-3">
            <span>Wirklich löschen? Das kann nicht rückgängig gemacht werden.</span>
            <button className="rounded-full bg-red-500 px-4 py-1.5 font-semibold text-white hover:bg-red-600">Ja, löschen</button>
          </form>
        </details>
      )}
    </article>
  );
}
