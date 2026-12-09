"use client";

import { useActionState } from "react";
import { shareBook, updateBook, type BookState } from "../actions";

export function ShareForm({ bookId, friends }: { bookId: string; friends: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<BookState, FormData>(shareBook.bind(null, bookId), undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <select name="friend" required defaultValue="" className="field !w-auto flex-1">
          <option value="" disabled>Freund:in auswählen…</option>
          {friends.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
        <select name="role" defaultValue="viewer" className="field !w-auto">
          <option value="viewer">darf ansehen</option>
          <option value="editor">darf Rezepte hinzufügen</option>
        </select>
        <button disabled={pending} className="btn btn-primary">Teilen</button>
      </div>
      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-600">{state.ok}</p>}
    </form>
  );
}

export function EditBookForm({ bookId, name, description }: { bookId: string; name: string; description: string | null }) {
  const [state, action, pending] = useActionState<BookState, FormData>(updateBook.bind(null, bookId), undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input name="name" defaultValue={name} required maxLength={100} className="field" />
      <input name="description" defaultValue={description ?? ""} maxLength={500} placeholder="Beschreibung" className="field" />
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-ghost">Speichern</button>
        {state?.error && <span className="text-sm text-red-500">{state.error}</span>}
        {state?.ok && <span className="text-sm text-green-600">{state.ok}</span>}
      </div>
    </form>
  );
}
