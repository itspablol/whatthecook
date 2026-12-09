-- Rezeptapp: Datenbank-Schema
-- Einmal komplett im Supabase SQL Editor ausführen ("Run").
-- Row Level Security (RLS) ist für jede Tabelle aktiv.

-- ===== Rezepte =====
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  ingredients text,
  instructions text,
  duration_minutes integer check (duration_minutes is null or duration_minutes between 1 and 1440),
  cuisine text,
  taste text check (taste is null or taste in ('süß', 'salzig', 'beides')),
  tags text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists recipes_user_id_idx on public.recipes (user_id);
create index if not exists recipes_created_at_idx on public.recipes (created_at desc);

alter table public.recipes enable row level security;

-- Alle angemeldeten Nutzer sehen die gemeinsame Bibliothek
create policy "Rezepte lesen (angemeldet)" on public.recipes
  for select to authenticated using (true);

-- Nur eigene Rezepte anlegen, ändern, löschen
create policy "Eigene Rezepte anlegen" on public.recipes
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Eigene Rezepte ändern" on public.recipes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Eigene Rezepte löschen" on public.recipes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ===== Sammlungen (eigene Listen, nur für den Besitzer sichtbar) =====
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create index if not exists collections_user_id_idx on public.collections (user_id);

alter table public.collections enable row level security;

create policy "Eigene Sammlungen verwalten" on public.collections
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.collection_recipes (
  collection_id uuid not null references public.collections (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, recipe_id)
);

create index if not exists collection_recipes_recipe_id_idx on public.collection_recipes (recipe_id);

alter table public.collection_recipes enable row level security;

create policy "Eigene Sammlungsinhalte verwalten" on public.collection_recipes
  for all to authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.user_id = (select auth.uid())
  ));

-- ===== Zugriff für die Data API =====
-- Neue Supabase-Projekte geben Tabellen nicht mehr automatisch frei.
-- Nur angemeldete Nutzer bekommen Zugriff; RLS oben regelt, was sie sehen dürfen.
grant select, insert, update, delete on public.recipes to authenticated;
grant select, insert, update, delete on public.collections to authenticated;
grant select, insert, update, delete on public.collection_recipes to authenticated;
revoke all on public.recipes, public.collections, public.collection_recipes from anon;
