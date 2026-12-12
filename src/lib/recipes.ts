export const CUISINES = [
  "Asiatisch",
  "Italienisch",
  "Deutsch",
  "Mediterran",
  "Mexikanisch",
  "Indisch",
  "Orientalisch",
  "Amerikanisch",
  "Französisch",
  "Sonstiges",
] as const;

export const TASTES = ["salzig", "süß", "beides"] as const;

export const DURATIONS = [15, 30, 45, 60, 90] as const;

export type Recipe = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  ingredients: string | null;
  instructions: string | null;
  duration_minutes: number | null;
  cuisine: string | null;
  taste: string | null;
  tags: string[];
  image_url: string | null;
  image_path: string | null;
  recipe_photo_path: string | null;
  created_at: string;
};

export type Book = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Filters = {
  q?: string;
  cuisine?: string;
  taste?: string;
  maxDuration?: number;
  book?: string;
  source?: Source;
};

// Woher kommen Zufallsvorschläge? Eigene Rezepte, allgemeine Gerichtsideen oder beides.
export const SOURCES = ["alle", "meine", "ideen"] as const;
export type Source = (typeof SOURCES)[number];

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type SearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export function parseFilters(sp: SearchParams): Filters {
  const cuisine = first(sp.kueche);
  const taste = first(sp.geschmack);
  const max = Number(first(sp.dauer));
  const q = first(sp.q)?.trim();
  const book = first(sp.buch);
  const source = first(sp.quelle);
  return {
    source: SOURCES.includes(source as never) ? (source as Source) : undefined,
    book: book && UUID_RE.test(book) ? book : undefined,
    q: q ? q.slice(0, 100) : undefined,
    cuisine: CUISINES.includes(cuisine as never) ? cuisine : undefined,
    taste: TASTES.includes(taste as never) ? taste : undefined,
    maxDuration: Number.isFinite(max) && max > 0 ? max : undefined,
  };
}

export function filtersToQuery(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.cuisine) p.set("kueche", f.cuisine);
  if (f.taste) p.set("geschmack", f.taste);
  if (f.maxDuration) p.set("dauer", String(f.maxDuration));
  if (f.book) p.set("buch", f.book);
  if (f.source) p.set("quelle", f.source);
  const s = p.toString();
  return s ? `?${s}` : "";
}

// Spalten für Abfragen. Mit Buch-Filter wird über die Buch-Zuordnung verknüpft.
export function recipeColumns(f: Filters, cols = "*") {
  return f.book ? `${cols}, book_recipes!inner(book_id)` : cols;
}

// Wendet die Filter auf eine Supabase-Abfrage an.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function applyFilters<Q extends { ilike: any; eq: any; lte: any; in: any }>(
  query: Q,
  f: Filters,
): Q {
  let q = query;
  if (f.q) q = q.ilike("title", `%${f.q.replace(/[%_\\]/g, (c) => "\\" + c)}%`);
  if (f.cuisine) q = q.eq("cuisine", f.cuisine);
  if (f.taste === "süß" || f.taste === "salzig") q = q.in("taste", [f.taste, "beides"]);
  else if (f.taste) q = q.eq("taste", f.taste);
  if (f.maxDuration) q = q.lte("duration_minutes", f.maxDuration);
  if (f.book) q = q.eq("book_recipes.book_id", f.book);
  return q;
}
