"use client";

import { useActionState } from "react";
import { createBook, type BookState } from "./actions";

export function NewBookForm() {
  const [state, action, pending] = useActionState<BookState, FormData>(createBook, undefined);
  return (
    <form action={action} className="card flex flex-col gap-3 p-5">
      <h2 className="font-bold">Neues Rezeptbuch</h2>
      <input name="name" required maxLength={100} placeholder="z. B. Schnelle Abendessen" className="field" />
      <input name="description" maxLength={500} placeholder="Beschreibung (optional)" className="field" />
      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary self-start">{pending ? "Anlegen…" : "Buch anlegen"}</button>
    </form>
  );
}
