# WhatTheCook 🍳

Rezepte sammeln und mit einem Klick einen zufälligen Kochvorschlag bekommen.

**Stack:** Next.js (PWA) · Supabase (Login + Postgres mit Row Level Security) · Vercel (Hosting)

## Funktionen (Stand MVP)

- Konto erstellen / anmelden (E-Mail + Passwort)
- Rezepte anlegen: Name, Beschreibung, Zutaten, Zubereitung, Kochdauer, Küche, süß/salzig, Bild-Link
- Gemeinsame Rezept-Bibliothek mit Suche und Filtern
- „Überrasch mich!“: zufälliger Vorschlag, optional gefiltert nach Dauer, Küche, Geschmack
- Nur wer ein Rezept angelegt hat, kann es löschen
- Installierbar auf dem Handy („Zum Startbildschirm hinzufügen“)

## Einrichtung

1. In Supabase im **SQL Editor** den Inhalt von `supabase/schema.sql` ausführen.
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
