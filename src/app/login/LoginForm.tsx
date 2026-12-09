"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

const field =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-900";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(signIn, undefined);
  const [signupState, signupAction, signupPending] = useActionState<AuthState, FormData>(signUp, undefined);
  const state = mode === "login" ? loginState : signupState;
  const pending = mode === "login" ? loginPending : signupPending;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 rounded-full bg-stone-200 p-1 text-sm dark:bg-stone-800">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full py-2 font-medium ${mode === m ? "bg-white shadow dark:bg-stone-950" : "text-stone-500"}`}
          >
            {m === "login" ? "Anmelden" : "Konto erstellen"}
          </button>
        ))}
      </div>
      <form action={mode === "login" ? loginAction : signupAction} className="flex flex-col gap-3">
        <input name="email" type="email" required autoComplete="email" placeholder="E-Mail" className={field} />
        <input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder={mode === "signup" ? "Passwort (mind. 8 Zeichen)" : "Passwort"}
          className={field}
        />
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.message && <p className="text-sm text-green-700 dark:text-green-400">{state.message}</p>}
        <button disabled={pending} className="rounded-full bg-orange-600 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60">
          {pending ? "Einen Moment…" : mode === "login" ? "Anmelden" : "Konto erstellen"}
        </button>
      </form>
    </div>
  );
}
