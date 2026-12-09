import { redirect } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { displayName, getFriendData, type Profile } from "@/lib/friends";
import { acceptRequest, removeFriendship } from "./actions";
import { AddFriendForm, InviteLink, ProfileForm } from "./FriendForms";

export default async function FriendsPage({ searchParams }: PageProps<"/freunde">) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const { add } = await searchParams;
  const supabase = await createClient();
  const [{ data: profile }, { friends, incoming, outgoing }] = await Promise.all([
    supabase.from("profiles").select("id, username, display_name").eq("id", userId).maybeSingle(),
    getFriendData(userId),
  ]);
  const me = profile as Profile | null;

  const person = (p: Profile, children: React.ReactNode) => (
    <li key={p.id} className="flex flex-wrap items-center gap-3 py-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-accent font-bold text-white">
        {displayName(p).replace("@", "")[0]?.toUpperCase()}
      </span>
      <div className="flex flex-col leading-tight">
        <span className="font-medium">{displayName(p)}</span>
        {p.display_name && <span className="text-xs text-muted">@{p.username}</span>}
      </div>
      <div className="ml-auto flex gap-3 text-sm">{children}</div>
    </li>
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold">Freunde</h1>
        <p className="text-sm text-muted">Mit Freunden kannst du Rezeptbücher teilen.</p>
      </div>

      {incoming.length > 0 && (
        <section className="card border-accent/50 p-5">
          <h2 className="text-lg font-bold">💌 Freundschaftsanfragen</h2>
          <ul className="divide-y divide-line">
            {incoming.map((p) => (
              person(p, <>
                <form action={acceptRequest.bind(null, p.id)}>
                  <button className="btn btn-primary !py-1.5">Annehmen</button>
                </form>
                <form action={removeFriendship.bind(null, p.id)}>
                  <button className="text-muted hover:text-accent">Ablehnen</button>
                </form>
              </>)
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card flex flex-col gap-4 p-5">
          <h2 className="text-lg font-bold">➕ Freund:in hinzufügen</h2>
          <AddFriendForm initial={typeof add === "string" ? add : undefined} />
          {me && (
            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
              <span className="text-muted">
                Oder schick deinen Link (dein Name: <b className="text-fg">@{me.username}</b>):
              </span>
              <InviteLink username={me.username} />
            </div>
          )}
        </section>

        {me && (
          <section className="card flex flex-col gap-3 p-5">
            <h2 className="text-lg font-bold">🙂 Mein Profil</h2>
            <ProfileForm username={me.username} displayName={me.display_name} />
          </section>
        )}
      </div>

      <section className="card p-5">
        <h2 className="text-lg font-bold">👯 Meine Freunde ({friends.length})</h2>
        {friends.length === 0 && <p className="mt-2 text-sm text-muted">Noch keine Freunde. Schick jemandem deinen Einladungslink!</p>}
        <ul className="divide-y divide-line">
          {friends.map((p) => (
            person(p, <>
              <form action={removeFriendship.bind(null, p.id)}>
                <button className="text-muted hover:text-accent">Entfernen</button>
              </form>
            </>)
          ))}
        </ul>
        {outgoing.length > 0 && (
          <>
            <h3 className="mt-4 text-sm font-semibold text-muted">Gesendete Anfragen</h3>
            <ul className="divide-y divide-line">
              {outgoing.map((p) => (
                person(p, <>
                  <span className="text-muted">wartet…</span>
                  <form action={removeFriendship.bind(null, p.id)}>
                    <button className="text-muted hover:text-accent">Zurückziehen</button>
                  </form>
                </>)
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
