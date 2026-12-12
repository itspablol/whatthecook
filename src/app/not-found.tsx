import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="text-6xl">🍳</div>
      <h1 className="text-3xl font-extrabold">Seite nicht gefunden</h1>
      <p className="max-w-md text-muted">
        Diese Seite gibt es nicht (mehr). Vielleicht wurde das Rezept gelöscht oder du hast keinen Zugriff darauf.
      </p>
      <Link href="/" className="btn btn-primary">Zur Startseite</Link>
    </div>
  );
}
