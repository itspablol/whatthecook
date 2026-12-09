-- WhatTheCook Update 2: Fotos, Rezeptbücher, Freunde, private Rezepte
-- Einmal komplett im Supabase SQL Editor ausführen ("Run").
-- Kann gefahrlos mehrfach ausgeführt werden.

-- ===== Alte, ungenutzte Sammlungs-Tabellen entfernen =====
drop table if exists public.collection_recipes;
drop table if exists public.collections;

-- ===== Fotos an Rezepten =====
alter table public.recipes add column if not exists image_path text;        -- Foto vom Gericht
alter table public.recipes add column if not exists recipe_photo_path text; -- Foto vom Rezept (z. B. Kochbuchseite)
alter table public.recipes add column if not exists updated_at timestamptz not null default now();

-- ===== Profile (Benutzername für Freunde) =====
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text check (display_name is null or char_length(display_name) <= 50),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "Profile lesen" on public.profiles;
create policy "Profile lesen" on public.profiles
  for select to authenticated using (true);
drop policy if exists "Eigenes Profil ändern" on public.profiles;
create policy "Eigenes Profil ändern" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Neues Konto -> automatisch Profil mit vorläufigem Benutzernamen
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  candidate text := 'koch_' || substr(md5(new.id::text), 1, 8);
begin
  for i in 1..5 loop
    begin
      insert into public.profiles (id, username) values (new.id, candidate)
      on conflict (id) do nothing;
      return new;
    exception when unique_violation then
      candidate := 'koch_' || substr(md5(random()::text), 1, 10);
    end;
  end loop;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profile für bereits bestehende Konten anlegen
insert into public.profiles (id, username)
select id, 'koch_' || substr(md5(id::text), 1, 8) from auth.users
on conflict do nothing;

-- ===== Freundschaften =====
create table if not exists public.friendships (
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
create index if not exists friendships_addressee_idx on public.friendships (addressee_id);
alter table public.friendships enable row level security;

drop policy if exists "Eigene Freundschaften sehen" on public.friendships;
create policy "Eigene Freundschaften sehen" on public.friendships
  for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));
drop policy if exists "Freundschaftsanfrage senden" on public.friendships;
create policy "Freundschaftsanfrage senden" on public.friendships
  for insert to authenticated
  with check ((select auth.uid()) = requester_id and status = 'pending');
drop policy if exists "Anfrage annehmen" on public.friendships;
create policy "Anfrage annehmen" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = addressee_id)
  with check ((select auth.uid()) = addressee_id and status = 'accepted');
drop policy if exists "Freundschaft beenden" on public.friendships;
create policy "Freundschaft beenden" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = a and f.addressee_id = b) or (f.requester_id = b and f.addressee_id = a))
  );
$$;

-- ===== Rezeptbücher =====
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text check (description is null or char_length(description) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists books_owner_idx on public.books (owner_id);
alter table public.books enable row level security;

create table if not exists public.book_members (
  book_id uuid not null references public.books (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'viewer' check (role in ('viewer', 'editor')),
  created_at timestamptz not null default now(),
  primary key (book_id, user_id)
);
create index if not exists book_members_user_idx on public.book_members (user_id);
alter table public.book_members enable row level security;

create table if not exists public.book_recipes (
  book_id uuid not null references public.books (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  added_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (book_id, recipe_id)
);
create index if not exists book_recipes_recipe_idx on public.book_recipes (recipe_id);
alter table public.book_recipes enable row level security;

-- Hilfsfunktionen (umgehen RLS gezielt, damit sich Regeln nicht gegenseitig blockieren)
create or replace function public.can_view_book(b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.books where id = b and owner_id = auth.uid())
      or exists (select 1 from public.book_members where book_id = b and user_id = auth.uid());
$$;

create or replace function public.can_edit_book(b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.books where id = b and owner_id = auth.uid())
      or exists (select 1 from public.book_members where book_id = b and user_id = auth.uid() and role = 'editor');
$$;

create or replace function public.is_book_owner(b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.books where id = b and owner_id = auth.uid());
$$;

create or replace function public.can_view_recipe(r uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.recipes where id = r and user_id = auth.uid())
      or exists (
        select 1 from public.book_recipes br
        where br.recipe_id = r and public.can_view_book(br.book_id)
      );
$$;

-- Bücher
drop policy if exists "Bücher sehen" on public.books;
create policy "Bücher sehen" on public.books
  for select to authenticated using (owner_id = (select auth.uid()) or public.can_view_book(id));
drop policy if exists "Bücher anlegen" on public.books;
create policy "Bücher anlegen" on public.books
  for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Eigene Bücher ändern" on public.books;
create policy "Eigene Bücher ändern" on public.books
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists "Eigene Bücher löschen" on public.books;
create policy "Eigene Bücher löschen" on public.books
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- Mitglieder: Besitzer teilt nur mit Freunden; Mitglieder dürfen sich selbst entfernen
drop policy if exists "Mitglieder sehen" on public.book_members;
create policy "Mitglieder sehen" on public.book_members
  for select to authenticated using (public.can_view_book(book_id));
drop policy if exists "Mit Freunden teilen" on public.book_members;
create policy "Mit Freunden teilen" on public.book_members
  for insert to authenticated
  with check (public.is_book_owner(book_id) and public.are_friends((select auth.uid()), user_id));
drop policy if exists "Rolle ändern" on public.book_members;
create policy "Rolle ändern" on public.book_members
  for update to authenticated
  using (public.is_book_owner(book_id)) with check (public.is_book_owner(book_id));
drop policy if exists "Teilen beenden" on public.book_members;
create policy "Teilen beenden" on public.book_members
  for delete to authenticated
  using (public.is_book_owner(book_id) or (select auth.uid()) = user_id);

-- Rezepte in Büchern: eigene Rezepte in Bücher legen, die man bearbeiten darf
drop policy if exists "Buchinhalt sehen" on public.book_recipes;
create policy "Buchinhalt sehen" on public.book_recipes
  for select to authenticated using (public.can_view_book(book_id));
drop policy if exists "Rezept ins Buch legen" on public.book_recipes;
create policy "Rezept ins Buch legen" on public.book_recipes
  for insert to authenticated
  with check (
    public.can_edit_book(book_id)
    and (select auth.uid()) = added_by
    and exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid()))
  );
drop policy if exists "Rezept aus Buch nehmen" on public.book_recipes;
create policy "Rezept aus Buch nehmen" on public.book_recipes
  for delete to authenticated
  using (public.can_edit_book(book_id) or (select auth.uid()) = added_by);

-- ===== Rezepte jetzt privat: nur eigene + aus geteilten Büchern =====
drop policy if exists "Rezepte lesen (angemeldet)" on public.recipes;
drop policy if exists "Rezepte lesen (eigene und geteilte)" on public.recipes;
create policy "Rezepte lesen (eigene und geteilte)" on public.recipes
  for select to authenticated using (user_id = (select auth.uid()) or public.can_view_recipe(id));

-- ===== Fotos: privater Speicher =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-images', 'recipe-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Hochladen/Löschen nur im eigenen Ordner (Ordnername = eigene Nutzer-ID)
drop policy if exists "Fotos hochladen (eigener Ordner)" on storage.objects;
create policy "Fotos hochladen (eigener Ordner)" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Fotos löschen (eigener Ordner)" on storage.objects;
create policy "Fotos löschen (eigener Ordner)" on storage.objects
  for delete to authenticated
  using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Ansehen: eigene Fotos und Fotos von Rezepten, die man sehen darf
drop policy if exists "Fotos ansehen" on storage.objects;
create policy "Fotos ansehen" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'recipe-images' and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.recipes r
        where (r.image_path = name or r.recipe_photo_path = name)
      )
    )
  );

-- ===== Zugriff für die Data API (nur angemeldete Nutzer) =====
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.friendships, public.books, public.book_members, public.book_recipes to authenticated;
revoke all on public.profiles, public.friendships, public.books, public.book_members, public.book_recipes from anon;
grant execute on function public.are_friends(uuid, uuid), public.can_view_book(uuid), public.can_edit_book(uuid),
  public.is_book_owner(uuid), public.can_view_recipe(uuid) to authenticated;
