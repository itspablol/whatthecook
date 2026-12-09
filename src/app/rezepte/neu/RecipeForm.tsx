"use client";

import { useActionState } from "react";
import { createRecipe, type FormState } from "../actions";
import { CUISINES, TASTES } from "@/lib/recipes";

const field =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-900";

export function RecipeForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createRecipe, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Name des Gerichts *</span>
        <input name="title" required maxLength={200} className={field} placeholder="z. B. Gebratene Nudeln mit Gemüse" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Kurzbeschreibung</span>
        <input name="description" maxLength={1000} className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Kochdauer (Minuten)</span>
          <input name="duration_minutes" type="number" min={1} max={1440} className={field} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Küche</span>
          <select name="cuisine" className={field} defaultValue="">
            <option value="">–</option>
            {CUISINES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Geschmack</span>
          <select name="taste" className={field} defaultValue="">
            <option value="">–</option>
            {TASTES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Zutaten (eine pro Zeile)</span>
        <textarea name="ingredients" rows={6} className={field} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Zubereitung</span>
        <textarea name="instructions" rows={8} className={field} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Bild-Link (optional, https://…)</span>
        <input name="image_url" type="url" className={field} />
      </label>
      {state?.error && <p className="text-red-600">{state.error}</p>}
      <button disabled={pending} className="self-start rounded-full bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60">
        {pending ? "Speichern…" : "Rezept speichern"}
      </button>
    </form>
  );
}
