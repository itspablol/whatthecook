// Liest die Supabase-Einstellungen. Für den Schlüssel werden auch
// die älteren bzw. alternativen Namen akzeptiert.
// Falls die Adresse mit "/rest/v1/" o. Ä. kopiert wurde, wird der Zusatz entfernt.
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .trim()
  .replace(/^(https:\/\/[^/]+).*$/, "$1");

export const SUPABASE_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  ""
).trim();
