import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { fehler, geloescht } = await searchParams;
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-10">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Willkommen bei <span className="bg-gradient-to-r from-brand to-accent bg-clip-text text-transparent">WhatTheCook</span></h1>
        <p className="mt-2 text-muted">Melde dich an, um Rezepte zu sammeln und Kochideen zu bekommen.</p>
      </div>
      {geloescht && <p className="card p-3 text-center text-sm">Dein Konto und alle deine Daten wurden gelöscht.</p>}
      {fehler && <p className="text-center text-sm text-red-600">Der Bestätigungslink hat nicht funktioniert. Bitte versuch es erneut.</p>}
      <div className="card p-6"><LoginForm /></div>
    </div>
  );
}
