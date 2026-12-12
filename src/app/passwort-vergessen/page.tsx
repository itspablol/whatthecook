"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type AuthState } from "../login/actions";
import { Captcha } from "@/components/Captcha";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordReset, undefined);
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold">Passwort vergessen?</h1>
        <p className="mt-2 text-muted">Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, mit dem du ein neues Passwort setzt.</p>
      </div>
      <form action={action} className="card flex flex-col gap-3 p-6">
        <input name="email" type="email" required autoComplete="email" placeholder="E-Mail" className="field" />
        <Captcha key={state?.n ?? 0} />
        {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
        {state?.message && <p className="text-sm text-green-600">{state.message}</p>}
        <button disabled={pending} className="btn btn-primary !py-3">{pending ? "Einen Moment…" : "Link schicken"}</button>
      </form>
      <Link href="/login" className="text-center text-sm text-muted hover:text-brand">← Zurück zur Anmeldung</Link>
    </div>
  );
}
