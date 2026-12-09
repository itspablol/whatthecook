import Link from "next/link";
import { createClient, getUserId } from "@/lib/supabase/server";
import type { Book } from "@/lib/recipes";
import { NewBookForm } from "./NewBookForm";

type BookRow = Book & { book_recipes: { count: number }[] };

export default async function BooksPage() {
  const userId = await getUserId();
  const supabase = await createClient();
  const { data } = await supabase.from("books").select("*, book_recipes(count)").order("name");
  const books = (data ?? []) as BookRow[];
  const own = books.filter((b) => b.owner_id === userId);
  const shared = books.filter((b) => b.owner_id !== userId);

  const ownerIds = [...new Set(shared.map((b) => b.owner_id))];
  const { data: owners } = ownerIds.length
    ? await supabase.from("profiles").select("id, username, display_name").in("id", ownerIds)
    : { data: [] };
  const ownerName = new Map((owners ?? []).map((o) => [o.id, o.display_name || `@${o.username}`]));

  const grid = (list: BookRow[], showOwner?: boolean) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((b) => (
        <Link key={b.id} href={`/buecher/${b.id}`} className="card flex flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:border-brand">
          <div className="text-3xl">📖</div>
          <h3 className="text-lg font-bold">{b.name}</h3>
          {b.description && <p className="line-clamp-2 text-sm text-muted">{b.description}</p>}
          <p className="mt-auto text-xs text-muted">
            {b.book_recipes[0]?.count ?? 0} Rezepte
            {showOwner && ` · von ${ownerName.get(b.owner_id) ?? "Freund:in"}`}
          </p>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold">Rezeptbücher</h1>
        <p className="text-sm text-muted">Sortiere deine Rezepte in Bücher und teile sie mit Freunden.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Meine Bücher</h2>
          {own.length ? grid(own) : <p className="text-muted">Du hast noch kein Buch angelegt.</p>}
        </div>
        <NewBookForm />
      </div>
      {shared.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Mit mir geteilt</h2>
          {grid(shared, true)}
        </div>
      )}
    </div>
  );
}
