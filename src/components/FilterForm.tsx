import { CUISINES, DURATIONS, TASTES, type Filters } from "@/lib/recipes";

const selectCls =
  "rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900";

export function FilterFields({ filters, withSearch }: { filters: Filters; withSearch?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      {withSearch && (
        <input
          name="q"
          defaultValue={filters.q ?? ""}
          placeholder="Suche nach Name…"
          className={`${selectCls} min-w-48 flex-1`}
        />
      )}
      <select name="dauer" defaultValue={filters.maxDuration ?? ""} className={selectCls} aria-label="Kochdauer">
        <option value="">Beliebige Dauer</option>
        {DURATIONS.map((d) => (
          <option key={d} value={d}>
            bis {d} Min.
          </option>
        ))}
      </select>
      <select name="kueche" defaultValue={filters.cuisine ?? ""} className={selectCls} aria-label="Küche">
        <option value="">Jede Küche</option>
        {CUISINES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select name="geschmack" defaultValue={filters.taste ?? ""} className={selectCls} aria-label="Geschmack">
        <option value="">Süß oder salzig</option>
        {TASTES.map((t) => (
          <option key={t} value={t}>
            {t[0].toUpperCase() + t.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}
