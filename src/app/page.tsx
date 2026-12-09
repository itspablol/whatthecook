import { FilterFields } from "@/components/FilterForm";

export default function Home() {
  return (
    <div className="flex flex-col items-center gap-8 py-10 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Was koche ich heute?</h1>
        <p className="text-stone-600 dark:text-stone-400">
          Ein Klick, und du bekommst einen zufälligen Vorschlag aus der Rezept-Bibliothek.
        </p>
      </div>
      <form action="/zufall" className="flex w-full max-w-xl flex-col items-center gap-5">
        <FilterFields filters={{}} />
        <button className="rounded-full bg-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-orange-700 active:scale-95">
          🎲 Überrasch mich!
        </button>
      </form>
    </div>
  );
}
