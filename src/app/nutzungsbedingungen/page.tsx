import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Nutzungsbedingungen – WhatTheCook" };

export default function TermsPage() {
  return (
    <LegalPage title="Nutzungsbedingungen">
      <h2>1. Anbieter und Geltung</h2>
      <p>
        {SITE.name} wird von {SITE.ownerName} (siehe <Link href="/impressum">Impressum</Link>) als privates,
        kostenloses Hobbyprojekt betrieben. Diese Bedingungen gelten für die Nutzung der Website und aller Funktionen.
        Mit der Registrierung erklärst du dich mit ihnen einverstanden.
      </p>

      <h2>2. Mindestalter</h2>
      <p>
        Du musst mindestens 16 Jahre alt sein. Wer jünger ist, darf {SITE.name} nur mit Zustimmung der Eltern nutzen.
      </p>

      <h2>3. Konto</h2>
      <ul>
        <li>Jede Person darf ein Konto anlegen. Die Angaben bei der Registrierung müssen stimmen.</li>
        <li>Halte dein Passwort geheim. Für Handlungen über dein Konto bist du verantwortlich, soweit du sie zu vertreten hast.</li>
        <li>Du kannst dein Konto jederzeit selbst unter „Konto“ löschen. Damit endet der Nutzungsvertrag.</li>
      </ul>

      <h2>4. Leistungen</h2>
      <p>
        {SITE.name} ist kostenlos. Es besteht kein Anspruch auf eine bestimmte Verfügbarkeit, auf bestimmte Funktionen
        oder auf den dauerhaften Betrieb. Wir dürfen Funktionen ändern, einschränken oder den Dienst ganz einstellen.
        Eine Einstellung kündigen wir mindestens vier Wochen vorher auf der Website an, damit du deine Daten über die
        Export-Funktion sichern kannst. Wartung, technische Störungen und Ausfälle der eingesetzten Anbieter können
        jederzeit zu Unterbrechungen führen.
      </p>

      <h2>5. Deine Inhalte</h2>
      <ul>
        <li>
          Rezepte, Texte und Fotos, die du hochlädst, bleiben deine. Du erlaubst uns nur, sie zu speichern, technisch
          aufzubereiten (z. B. Bilder zu verkleinern) und dir sowie den Personen anzuzeigen, mit denen du sie teilst.
          Diese Erlaubnis endet, wenn du die Inhalte oder dein Konto löschst.
        </li>
        <li>
          Du darfst nur Inhalte hochladen, an denen du die nötigen Rechte hast. Das gilt besonders für Fotos und für
          abfotografierte Kochbuchseiten: Diese sind nur für deinen privaten Gebrauch erlaubt, das Weitergeben kann die
          Rechte des Verlags verletzen.
        </li>
        <li>
          Verboten sind rechtswidrige, beleidigende, belästigende, pornografische oder gewaltverherrlichende Inhalte,
          Werbung, Spam sowie Inhalte, die Rechte Dritter verletzen.
        </li>
        <li>
          Stellt jemand wegen deiner Inhalte berechtigte Ansprüche gegen uns, stellst du uns davon frei, soweit du die
          Rechtsverletzung zu vertreten hast.
        </li>
      </ul>

      <h2>6. Maßnahmen bei Verstößen</h2>
      <p>
        Bei Verstößen gegen diese Bedingungen oder gegen Gesetze dürfen wir Inhalte entfernen und Konten vorübergehend
        oder dauerhaft sperren oder löschen. Dabei berücksichtigen wir deine berechtigten Interessen und informieren
        dich in der Regel vorher per E-Mail. Rechtswidrige Inhalte kann jeder an{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> melden.
      </p>

      <h2>7. Rezepte und Gerichtsideen ohne Gewähr</h2>
      <p>
        Rezepte stammen von Nutzern, Gerichtsideen sind allgemeine Vorschläge. Wir prüfen sie nicht auf Richtigkeit,
        Zutaten, Allergene, Nährwerte, Garzeiten oder Lebensmittelsicherheit. Kochdauern sind grobe Richtwerte. Prüfe
        selbst, ob ein Gericht für dich geeignet ist, besonders bei Allergien und Unverträglichkeiten, und achte auf
        sichere Zubereitung.
      </p>

      <h2>8. Datensicherung</h2>
      <p>
        Wir sichern die Daten nach unseren Möglichkeiten, schulden aber keine Datensicherung für dich. Bitte sichere
        Inhalte, die dir wichtig sind, zusätzlich selbst, zum Beispiel über den Export unter „Konto“.
      </p>

      <h2>9. Haftung</h2>
      <ul>
        <li>
          Da {SITE.name} unentgeltlich ist, haften wir nur für Vorsatz und grobe Fahrlässigkeit. Das gilt auch für den
          Verlust von Daten.
        </li>
        <li>
          Unberührt bleibt die Haftung für Schäden aus der Verletzung von Leben, Körper oder Gesundheit, nach dem
          Produkthaftungsgesetz und bei arglistig verschwiegenen Mängeln.
        </li>
        <li>
          Für Ausfälle oder Fehler der eingesetzten Dienstleister (Hosting, Datenbank, E-Mail) haften wir nur, soweit
          uns selbst Vorsatz oder grobe Fahrlässigkeit trifft.
        </li>
      </ul>

      <h2>10. Änderungen dieser Bedingungen</h2>
      <p>
        Wir können diese Bedingungen mit Wirkung für die Zukunft ändern, wenn es dafür einen sachlichen Grund gibt
        (z. B. neue Funktionen oder geänderte Rechtslage). Wir informieren dich mindestens vier Wochen vorher. Wenn du
        nicht einverstanden bist, kannst du dein Konto jederzeit löschen.
      </p>

      <h2>11. Schlussbestimmungen</h2>
      <p>
        Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften deines Wohnsitzstaates bleiben unberührt. Sollte
        eine Bestimmung unwirksam sein, bleiben die übrigen wirksam.
      </p>
    </LegalPage>
  );
}
