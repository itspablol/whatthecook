import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DeleteAccountForm } from "./DeleteAccountForm";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");
  const email = typeof claims.email === "string" ? claims.email : "";

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold">Mein Konto</h1>

      <section className="card flex flex-col gap-3 p-5">
        <h2 className="text-lg font-bold">Anmeldung</h2>
        <p className="text-sm">
          Angemeldet als <b>{email}</b>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/freunde" className="btn btn-ghost">Benutzername und Profil ändern</Link>
          <Link href="/passwort-neu" className="btn btn-ghost">Passwort ändern</Link>
          <form action="/auth/signout" method="post">
            <button className="btn btn-ghost">Abmelden</button>
          </form>
        </div>
      </section>

      <section className="card flex flex-col gap-3 p-5">
        <h2 className="text-lg font-bold">Meine Daten herunterladen</h2>
        <p className="text-sm text-muted">
          Eine Datei mit deinen Rezepten, Büchern und Freundschaften, inklusive Links zu deinen Fotos. Gut als eigene
          Sicherung.
        </p>
        <a href="/konto/export" className="btn btn-ghost self-start">⬇️ Export herunterladen</a>
      </section>

      <section className="card flex flex-col gap-3 border-red-300 p-5 dark:border-red-900">
        <h2 className="text-lg font-bold text-red-500">Konto löschen</h2>
        <p className="text-sm text-muted">
          Dabei werden dein Konto und alle deine Daten sofort und endgültig gelöscht: deine Rezepte mit allen Fotos,
          deine Rezeptbücher, deine Freundschaften und dein Profil. Bücher, die du mit Freunden geteilt hast,
          verschwinden auch bei ihnen. Das lässt sich nicht rückgängig machen.
        </p>
        <DeleteAccountForm />
      </section>
    </div>
  );
}
