import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { fehler } = await searchParams;
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Willkommen!</h1>
        <p className="text-stone-600 dark:text-stone-400">Melde dich an, um Rezepte zu sammeln und Kochideen zu bekommen.</p>
      </div>
      {fehler && <p className="text-center text-sm text-red-600">Der Bestätigungslink hat nicht funktioniert. Bitte versuch es erneut.</p>}
      <LoginForm />
    </div>
  );
}
