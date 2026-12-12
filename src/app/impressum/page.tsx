import type { Metadata } from "next";
import Link from "next/link";
import { Address, LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum – WhatTheCook" };

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <h2>Angaben gemäß § 18 Abs. 1 MStV und § 5 DDG</h2>
      <Address />

      <h2>Verantwortlich für den Inhalt</h2>
      <p>
        {SITE.ownerName}, Anschrift wie oben.
      </p>

      <h2>Art des Angebots</h2>
      <p>
        {SITE.name} ist ein privat betriebenes, kostenloses und nicht-kommerzielles Hobbyprojekt. Es gibt keine
        Werbung und keine kostenpflichtigen Leistungen.
      </p>

      <h2>Inhalte von Nutzerinnen und Nutzern</h2>
      <p>
        Rezepte, Fotos und Texte, die Nutzer anlegen, stammen von diesen Nutzern selbst. Für fremde Inhalte sind wir
        nach den allgemeinen Gesetzen erst verantwortlich, sobald wir von einer konkreten Rechtsverletzung Kenntnis
        erhalten. Rechtswidrige Inhalte bitte an <a href={`mailto:${SITE.email}`}>{SITE.email}</a> melden. Wir prüfen
        Meldungen zügig und entfernen rechtswidrige Inhalte.
      </p>

      <h2>Links zu anderen Websites</h2>
      <p>
        {SITE.name} enthält Links zu Websites Dritter, zum Beispiel zur Rezeptsuche bei Google. Auf deren Inhalte haben
        wir keinen Einfluss. Für sie ist der jeweilige Anbieter verantwortlich. Zum Zeitpunkt der Verlinkung waren keine
        Rechtsverstöße erkennbar. Bei Bekanntwerden von Rechtsverletzungen entfernen wir solche Links umgehend.
      </p>

      <h2>Streitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <p>
        Weitere Informationen: <Link href="/datenschutz">Datenschutzerklärung</Link> und{" "}
        <Link href="/nutzungsbedingungen">Nutzungsbedingungen</Link>.
      </p>
    </LegalPage>
  );
}
