import Link from "next/link";
import { FilterFields } from "@/components/FilterForm";
import { getVisibleBooks } from "@/lib/books";

export default async function Home() {
  const books = await getVisibleBooks();
  return (
    <div className="flex flex-col items-center gap-10 py-8 text-center sm:py-14">
      <div className="flex flex-col items-center gap-4">
        <span className="chip">🎲 Zufallsgenerator</span>
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-6xl">
          Was koche ich{" "}
          <span className="bg-gradient-to-r from-brand to-accent bg-clip-text text-transparent">heute?</span>
        </h1>
        <p className="max-w-md text-muted">
          Wähle optional ein paar Filter und lass dich überraschen.
        </p>
      </div>
      <form action="/zufall" className="card flex w-full max-w-2xl flex-col items-center gap-6 p-6 sm:p-8">
        <FilterFields filters={{}} books={books} />
        <button className="btn btn-primary !px-10 !py-4 !text-lg">Überrasch mich!</button>
      </form>
      <div className="flex flex-wrap justify-center gap-3 text-sm">
        <Link href="/rezepte/neu" className="btn btn-ghost">➕ Rezept hinzufügen</Link>
        <Link href="/buecher" className="btn btn-ghost">📚 Meine Rezeptbücher</Link>
      </div>
    </div>
  );
}
