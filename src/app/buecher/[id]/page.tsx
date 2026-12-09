import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { UUID_RE, type Book, type Recipe } from "@/lib/recipes";
import { signImages } from "@/lib/images";
import { displayName, getFriendData, type Profile } from "@/lib/friends";
import { RecipeCard } from "@/components/RecipeCard";
import { addRecipesToBook, deleteBook, removeMember, setMemberRole } from "../actions";
import { EditBookForm, ShareForm } from "./BookForms";

export default async function BookPage({ params }: PageProps<"/buecher/[id]">) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const userId = await getUserId();
  if (!userId) notFound();
  const supabase = await createClient();

  const [{ data: book }, { data: members }, { data: entries }] = await Promise.all([
    supabase.from("books").select("*").eq("id", id).maybeSingle(),
    supabase.from("book_members").select("user_id, role").eq("book_id", id),
    supabase.from("book_recipes").select("recipe_id, recipes(*)").eq("book_id", id).order("added_at", { ascending: false }),
  ]);
  if (!book) notFound();
  const b = book as Book;
  const isOwner = b.owner_id === userId;
  const myRole = members?.find((m) => m.user_id === userId)?.role;
  const canEdit = isOwner || myRole === "editor";

  const recipes = ((entries ?? []) as unknown as { recipes: Recipe | null }[])
    .map((e) => e.recipes)
    .filter((r): r is Recipe => !!r);
  const images = await signImages(recipes.map((r) => r.image_path));

  const profileIds = [b.owner_id, ...(members ?? []).map((m) => m.user_id)];
  const { data: profiles } = await supabase.from("profiles").select("id, username, display_name").in("id", profileIds);
  const nameOf = new Map(((profiles ?? []) as Profile[]).map((p) => [p.id, displayName(p)]));

  // Eigene Rezepte, die noch nicht im Buch sind
  let addable: Pick<Recipe, "id" | "title">[] = [];
  if (canEdit) {
    const { data: mine } = await supabase.from("recipes").select("id, title").eq("user_id", userId).order("title");
    addable = (mine ?? []).filter((r) => !recipes.some((x) => x.id === r.id));
  }

  let shareable: { id: string; name: string }[] = [];
  if (isOwner) {
    const { friends } = await getFriendData(userId);
    const memberIds = new Set((members ?? []).map((m) => m.user_id));
    shareable = friends.filter((f) => !memberIds.has(f.id)).map((f) => ({ id: f.id, name: displayName(f) }));
  }

  return (
    <div className="flex flex-col gap-8">
      <Link href="/buecher" className="text-sm text-muted hover:underline">← Alle Bücher</Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="chip self-start">
            {isOwner ? "Mein Buch" : `von ${nameOf.get(b.owner_id) ?? "Freund:in"}`}
          </span>
          <h1 className="text-4xl font-extrabold">{b.name}</h1>
          {b.description && <p className="text-muted">{b.description}</p>}
        </div>
        <Link href={`/zufall?buch=${b.id}`} className="btn btn-primary">🎲 Zufall aus diesem Buch</Link>
      </header>

      {recipes.length === 0 ? (
        <div className="card p-8 text-center text-muted">Noch keine Rezepte in diesem Buch.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} imageUrl={r.image_path ? images.get(r.image_path) : undefined} mine={r.user_id === userId} />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {canEdit && (
          <section className="card flex flex-col gap-3 p-5">
            <h2 className="text-lg font-bold">➕ Eigene Rezepte hinzufügen</h2>
            {addable.length === 0 ? (
              <p className="text-sm text-muted">
                Alle deine Rezepte sind schon drin. <Link href="/rezepte/neu" className="text-brand underline">Neues Rezept anlegen</Link>
              </p>
            ) : (
              <form action={addRecipesToBook.bind(null, b.id)} className="flex flex-col gap-3">
                <div className="flex max-h-56 flex-col gap-1 overflow-auto">
                  {addable.map((r) => (
                    <label key={r.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-soft">
                      <input type="checkbox" name="recipes" value={r.id} className="accent-[var(--brand)]" />
                      {r.title}
                    </label>
                  ))}
                </div>
                <button className="btn btn-ghost self-start">Ausgewählte hinzufügen</button>
              </form>
            )}
          </section>
        )}

        <section className="card flex flex-col gap-4 p-5">
          <h2 className="text-lg font-bold">👥 Geteilt mit</h2>
          {(members ?? []).length === 0 && <p className="text-sm text-muted">Mit niemandem geteilt.</p>}
          <ul className="flex flex-col gap-2">
            {(members ?? []).map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{nameOf.get(m.user_id) ?? "Freund:in"}</span>
                <span className="text-muted">{m.role === "editor" ? "darf hinzufügen" : "darf ansehen"}</span>
                {isOwner && (
                  <span className="ml-auto flex gap-2">
                    <form action={setMemberRole.bind(null, b.id, m.user_id, m.role === "editor" ? "viewer" : "editor")}>
                      <button className="text-brand hover:underline">{m.role === "editor" ? "nur ansehen" : "hinzufügen erlauben"}</button>
                    </form>
                    <form action={removeMember.bind(null, b.id, m.user_id)}>
                      <button className="text-muted hover:text-accent">entfernen</button>
                    </form>
                  </span>
                )}
              </li>
            ))}
          </ul>
          {isOwner &&
            (shareable.length > 0 ? (
              <ShareForm bookId={b.id} friends={shareable} />
            ) : (
              <p className="text-sm text-muted">
                Zum Teilen brauchst du Freunde. <Link href="/freunde" className="text-brand underline">Freunde hinzufügen</Link>
              </p>
            ))}
          {!isOwner && (
            <form action={removeMember.bind(null, b.id, userId)}>
              <button className="text-sm text-muted hover:text-accent">Buch verlassen</button>
            </form>
          )}
        </section>
      </div>

      {isOwner && (
        <section className="card flex flex-col gap-3 p-5">
          <h2 className="text-lg font-bold">⚙️ Buch bearbeiten</h2>
          <EditBookForm bookId={b.id} name={b.name} description={b.description} />
          <details className="text-sm">
            <summary className="cursor-pointer text-muted hover:text-accent">Buch löschen…</summary>
            <form action={deleteBook.bind(null, b.id)} className="mt-2 flex items-center gap-3">
              <span>Die Rezepte bleiben erhalten, nur das Buch verschwindet.</span>
              <button className="rounded-full bg-red-500 px-4 py-1.5 font-semibold text-white hover:bg-red-600">Löschen</button>
            </form>
          </details>
        </section>
      )}
    </div>
  );
}
