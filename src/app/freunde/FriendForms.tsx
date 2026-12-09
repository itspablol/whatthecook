"use client";

import { useActionState, useState } from "react";
import { sendRequest, updateProfile, type FriendState } from "./actions";

export function AddFriendForm({ initial }: { initial?: string }) {
  const [state, action, pending] = useActionState<FriendState, FormData>(sendRequest, undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input name="username" defaultValue={initial} required placeholder="Benutzername, z. B. anna_kocht" className="field" />
        <button disabled={pending} className="btn btn-primary shrink-0">Anfrage senden</button>
      </div>
      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-600">{state.ok}</p>}
    </form>
  );
}

export function ProfileForm({ username, displayName }: { username: string; displayName: string | null }) {
  const [state, action, pending] = useActionState<FriendState, FormData>(updateProfile, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Benutzername (damit finden dich Freunde)</span>
        <div className="flex items-center gap-1">
          <span className="text-muted">@</span>
          <input name="username" defaultValue={username} required maxLength={20} className="field" />
        </div>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Anzeigename (optional)</span>
        <input name="display_name" defaultValue={displayName ?? ""} maxLength={50} placeholder="z. B. Miguel" className="field" />
      </label>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-ghost">Speichern</button>
        {state?.error && <span className="text-sm text-red-500">{state.error}</span>}
        {state?.ok && <span className="text-sm text-green-600">{state.ok}</span>}
      </div>
    </form>
  );
}

export function InviteLink({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={async () => {
        const url = `${location.origin}/freunde?add=${username}`;
        if (navigator.share) {
          try {
            await navigator.share({ title: "WhatTheCook", text: "Lass uns auf WhatTheCook Rezepte teilen!", url });
            return;
          } catch {}
        }
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? "✓ Link kopiert" : "🔗 Einladungslink teilen"}
    </button>
  );
}
