-- WhatTheCook Update 3: Konto selbst löschen
-- Einmal komplett im Supabase SQL Editor ausführen ("Run").

-- Löscht das Konto der angemeldeten Person. Alle eigenen Daten
-- (Profil, Rezepte, Bücher, Freundschaften, Freigaben) hängen per
-- "on delete cascade" am Konto und verschwinden mit.
-- Die Fotos löscht die App vorher über die Speicher-Schnittstelle.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Nicht angemeldet';
  end if;
  delete from auth.users where id = uid;
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
