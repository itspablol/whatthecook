import "server-only";
import { createClient } from "@/lib/supabase/server";

export const BUCKET = "recipe-images";

// Erzeugt zeitlich begrenzte Links für private Fotos (1 Stunde gültig).
export async function signImages(paths: (string | null | undefined)[]) {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const map = new Map<string, string>();
  if (!unique.length) return map;
  const supabase = await createClient();
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(unique, 3600);
  data?.forEach((d) => {
    if (d.path && d.signedUrl) map.set(d.path, d.signedUrl);
  });
  return map;
}

export function isOwnImagePath(path: string | null, userId: string) {
  return !!path && path.startsWith(`${userId}/`) && /^[0-9a-f-]+\/[0-9a-f-]+\.(jpg|png|webp)$/i.test(path);
}
