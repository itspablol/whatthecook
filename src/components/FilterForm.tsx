import { CUISINES, DURATIONS, SOURCES, TASTES, type Book, type Filters, type Source } from "@/lib/recipes";

const sel = "field !w-auto cursor-pointer";

const SOURCE_LABELS: Record<Source, string> = {
  alle: "✨ Alles",
  meine: "📖 Meine Rezepte",
  ideen: "💡 Gerichtsideen",
};

// Auswahl, woher der Zufallsvorschlag kommt.
export function SourcePicker({ value }: { value?: Source }) {
  const current = value ?? "alle";
  return (
    <div className="inline-flex rounded-full bg-soft p-1 text-sm" role="radiogroup" aria-label="Vorschläge aus">
      {SOURCES.map((s) => (
        <label
          key={s}
          className="cursor-pointer rounded-full px-3 py-1.5 font-medium text-muted has-[:checked]:bg-surface has-[:checked]:text-brand has-[:checked]:shadow"
        >
          <input type="radio" name="quelle" value={s} defaultChecked={s === current} className="sr-only" />
          {SOURCE_LABELS[s]}
        </label>
      ))}
    </div>
  );
}

export function FilterFields({
  filters,
  withSearch,
  books,
}: {
  filters: Filters;
  withSearch?: boolean;
  books?: Book[];
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {withSearch && (
        <input name="q" defaultValue={filters.q ?? ""} placeholder="🔍 Suche nach Name…" className="field min-w-48 flex-1" />
      )}
      {books && books.length > 0 && (
        <select name="buch" defaultValue={filters.book ?? ""} className={sel} aria-label="Rezeptbuch">
          <option value="">📚 Alle Bücher</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      )}
      <select name="dauer" defaultValue={filters.maxDuration ?? ""} className={sel} aria-label="Kochdauer">
        <option value="">⏱️ Jede Dauer</option>
        {DURATIONS.map((d) => (
          <option key={d} value={d}>
            bis {d} Min.
          </option>
        ))}
      </select>
      <select name="kueche" defaultValue={filters.cuisine ?? ""} className={sel} aria-label="Küche">
        <option value="">🌍 Jede Küche</option>
        {CUISINES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select name="geschmack" defaultValue={filters.taste ?? ""} className={sel} aria-label="Geschmack">
        <option value="">🍯 Süß oder salzig</option>
        {TASTES.map((t) => (
          <option key={t} value={t}>
            {t[0].toUpperCase() + t.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}
