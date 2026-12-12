// Angaben für Impressum, Datenschutz und Kontakt.
// Alles in [ECKIGEN KLAMMERN] muss vor dem Start ausgefüllt werden.
export const SITE = {
  name: "WhatTheCook",
  url: "https://whatthecook.vercel.app",
  ownerName: "[VORNAME NACHNAME]",
  street: "[STRASSE HAUSNUMMER]",
  city: "[PLZ ORT]",
  country: "Deutschland",
  email: "[KONTAKT-E-MAIL]",
  // Zuständige Datenschutz-Aufsichtsbehörde des eigenen Bundeslands
  supervisoryAuthority: "[DATENSCHUTZ-AUFSICHTSBEHÖRDE DEINES BUNDESLANDS, mit Link]",
  // Region des Supabase-Projekts (Supabase → Project Settings → General)
  supabaseRegion: "Frankfurt am Main, Deutschland (EU)",
  // Später, wenn ein eigener Mail-Dienst eingerichtet ist, z. B. "Brevo (Sendinblue GmbH, Berlin)"
  mailProvider: "",
  legalUpdated: "12. Dezember 2026",
};

export const hasPlaceholders = Object.values(SITE).some((v) => typeof v === "string" && v.includes("["));
