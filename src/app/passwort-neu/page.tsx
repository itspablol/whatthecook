"use client";

import Link from "next/link";
import { useActionState } from "react";
import { setNewPassword, type PwState } from "./actions";

export default function NewPasswordPage() {
  const [state, action, pending] = useActionState<PwState, FormData>(setNewPassword, undefined);
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-10">
      <h1 className="text-center text-3xl font-extrabold">Neues Passwort</h1>
      {state?.ok ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          <p className="text-green-600">{state.ok}</p>
          <Link href="/" className="btn btn-primary">Weiter zur Startseite</Link>
        </div>
      ) : (
        <form action={action} className="card flex flex-col gap-3 p-6">
          <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Neues Passwort (mind. 8 Zeichen)" className="field" />
          <input name="repeat" type="password" required minLength={8} autoComplete="new-password" placeholder="Neues Passwort wiederholen" className="field" />
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
          <button disabled={pending} className="btn btn-primary !py-3">{pending ? "Speichern…" : "Passwort speichern"}</button>
        </form>
      )}
    </div>
  );
}
