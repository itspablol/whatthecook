"use client";

import { useActionState } from "react";
import { deleteAccount, type DeleteState } from "./actions";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteAccount, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm">
        <span>
          Zum Bestätigen tippe <b>LÖSCHEN</b> in das Feld:
        </span>
        <input name="confirm" autoComplete="off" required className="field max-w-xs" />
      </label>
      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      <button
        disabled={pending}
        className="self-start rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
      >
        {pending ? "Wird gelöscht…" : "Konto endgültig löschen"}
      </button>
    </form>
  );
}
