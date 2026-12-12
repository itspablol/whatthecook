# WhatTheCook 🍳

Rezepte sammeln und mit einem Klick einen zufälligen Kochvorschlag bekommen.

**Stack:** Next.js (PWA) · Supabase (Login + Postgres mit Row Level Security) · Vercel (Hosting)

## Funktionen

- Konto erstellen / anmelden (E-Mail + Passwort)
- Rezepte anlegen und bearbeiten: Name, Beschreibung, Zutaten, Zubereitung, Kochdauer, Küche, süß/salzig
- Zwei Fotos pro Rezept: das fertige Gericht und das Rezept selbst (z. B. Kochbuchseite), privat gespeichert
- Rezeptbücher zum Sortieren, teilbar mit Freunden (nur ansehen oder auch hinzufügen)
- Freunde über Benutzernamen oder Einladungslink
- Rezepte sind privat: sichtbar nur für dich und Freunde, mit denen du ein Buch teilst
- „Überrasch mich!“: zufälliger Vorschlag, optional gefiltert nach Buch, Dauer, Küche, Geschmack
- Konto samt allen Daten selbst löschen, Daten-Export als Datei, Passwort vergessen/ändern
- Impressum, Datenschutzerklärung, Nutzungsbedingungen (Angaben in `src/lib/site.ts`)
- Spam-Schutz: verstecktes Bot-Feld, optional Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`)
- Lila/rosa Design mit Hell-/Dunkel-Umschalter, installierbar auf dem Handy

## Einrichtung

1. In Supabase im **SQL Editor** nacheinander ausführen:
   1. `supabase/schema.sql`
   2. `supabase/002_fotos_buecher_freunde.sql`
   3. `supabase/003_konto_loeschen.sql`
2. Umgebungsvariablen setzen (siehe `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. In Supabase unter **Authentication → URL Configuration** die Website-Adresse als Site URL und `https://DEINE-ADRESSE/auth/callback` als Redirect URL eintragen.

Den geheimen `secret`/`service_role`-Schlüssel braucht diese App **nicht**. Er gehört nie ins Repo oder zu Vercel.

## Lokal starten (optional)

```bash
cp .env.example .env.local   # Werte eintragen
npm install
npm run dev
```
