"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/rezepte/actions";
import { CUISINES, TASTES, type Book, type Recipe } from "@/lib/recipes";
import { ImageUpload } from "@/components/ImageUpload";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

export function RecipeForm({
  action,
  userId,
  recipe,
  imageUrls,
  books,
  submitLabel,
}: {
  action: Action;
  userId: string;
  recipe?: Recipe;
  imageUrls?: { image?: string; photo?: string };
  books?: Book[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, undefined);
  const label = "text-sm font-medium";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className={label}>Name des Gerichts *</span>
        <input name="title" required maxLength={200} defaultValue={recipe?.title} className="field" placeholder="z. B. Gebratene Nudeln mit Gemüse" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Kurzbeschreibung</span>
        <input name="description" maxLength={1000} defaultValue={recipe?.description ?? ""} className="field" placeholder="Ein Satz, worum es geht" />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <span className={label}>Kochdauer (Minuten)</span>
          <input name="duration_minutes" type="number" min={1} max={1440} defaultValue={recipe?.duration_minutes ?? ""} className="field" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Küche</span>
          <select name="cuisine" className="field" defaultValue={recipe?.cuisine ?? ""}>
            <option value="">–</option>
            {CUISINES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Geschmack</span>
          <select name="taste" className="field" defaultValue={recipe?.taste ?? ""}>
            <option value="">–</option>
            {TASTES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <ImageUpload
          name="image_path"
          label="Foto vom Gericht"
          hint="So sieht es fertig aus"
          userId={userId}
          initialPath={recipe?.image_path}
          initialUrl={imageUrls?.image}
        />
        <ImageUpload
          name="recipe_photo_path"
          label="Foto vom Rezept"
          hint="z. B. Kochbuchseite oder Notizzettel"
          userId={userId}
          initialPath={recipe?.recipe_photo_path}
          initialUrl={imageUrls?.photo}
        />
        <p className="text-xs text-muted sm:col-span-2">
          Lade nur Fotos hoch, an denen du die Rechte hast. Fotos von Kochbuchseiten sind nur für deinen privaten Gebrauch
          erlaubt, bitte nicht in geteilte Bücher legen.
        </p>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Zutaten (eine pro Zeile)</span>
        <textarea name="ingredients" rows={6} defaultValue={recipe?.ingredients ?? ""} className="field" placeholder={"200 g Nudeln\n1 Paprika\n2 EL Sojasauce"} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Zubereitung</span>
        <textarea name="instructions" rows={8} defaultValue={recipe?.instructions ?? ""} className="field" />
      </label>
      {books && books.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className={`${label} mb-1.5`}>In Rezeptbücher legen</legend>
          <div className="flex flex-wrap gap-2">
            {books.map((b) => (
              <label key={b.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-soft has-[:checked]:text-brand">
                <input type="checkbox" name="books" value={b.id} className="accent-[var(--brand)]" />
                {b.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {state?.error && <p className="text-red-500">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary self-start !px-8 !py-3">
        {pending ? "Speichern…" : submitLabel}
      </button>
    </form>
  );
}
