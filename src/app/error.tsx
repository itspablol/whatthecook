"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="text-6xl">🫠</div>
      <h1 className="text-3xl font-extrabold">Da ist etwas schiefgelaufen</h1>
      <p className="max-w-md text-muted">Bitte versuch es noch einmal. Wenn der Fehler bleibt, melde dich über den Kontakt-Link unten.</p>
      <div className="flex gap-2">
        <button onClick={reset} className="btn btn-primary">Nochmal versuchen</button>
        <Link href="/" className="btn btn-ghost">Zur Startseite</Link>
      </div>
    </div>
  );
}
