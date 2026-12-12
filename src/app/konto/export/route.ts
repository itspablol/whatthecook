import { NextResponse } from "next/server";
import { createClient, getUserId } from "@/lib/supabase/server";
import { BUCKET } from "@/lib/images";

// Lädt alle eigenen Daten als JSON-Datei herunter (Recht auf Datenübertragbarkeit).
export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  const supabase = await createClient();

  const [{ data: claims }, profile, recipes, books, bookRecipes, members, friendships] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("profiles").select("username, display_name, created_at").eq("id", userId).maybeSingle(),
    supabase.from("recipes").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("books").select("*").eq("owner_id", userId).order("created_at"),
    supabase.from("book_recipes").select("book_id, recipe_id, added_at").eq("added_by", userId),
    supabase.from("book_members").select("book_id, role, created_at").eq("user_id", userId),
    supabase.from("friendships").select("requester_id, addressee_id, status, created_at"),
  ]);

  // Fotos als Links, 7 Tage gültig
  const paths = (recipes.data ?? []).flatMap((r) => [r.image_path, r.recipe_photo_path]).filter(Boolean) as string[];
  const { data: signed } = paths.length
    ? await supabase.storage.from(BUCKET).createSignedUrls(paths, 7 * 24 * 3600)
    : { data: [] };
  const urlOf = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  const body = {
    hinweis: "Export deiner Daten aus WhatTheCook. Foto-Links sind 7 Tage gültig.",
    exportiert_am: new Date().toISOString(),
    konto: { email: claims?.claims?.email ?? null, ...profile.data },
    rezepte: (recipes.data ?? []).map((r) => ({
      ...r,
      foto_gericht_link: r.image_path ? (urlOf.get(r.image_path) ?? null) : null,
      foto_rezept_link: r.recipe_photo_path ? (urlOf.get(r.recipe_photo_path) ?? null) : null,
    })),
    rezeptbuecher: books.data ?? [],
    von_mir_in_buecher_gelegt: bookRecipes.data ?? [],
    mit_mir_geteilte_buecher: members.data ?? [],
    freundschaften: friendships.data ?? [],
  };

  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="whatthecook-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
