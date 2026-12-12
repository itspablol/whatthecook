import type { Metadata } from "next";
import Link from "next/link";
import { Address, LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Datenschutzerklärung – WhatTheCook" };

const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <p>
        Hier erklären wir, welche personenbezogenen Daten {SITE.name} verarbeitet, wozu und auf welcher
        Rechtsgrundlage, und welche Rechte du hast. Wir verarbeiten nur die Daten, die für den Betrieb nötig sind. Es
        gibt keine Werbung, kein Tracking und keine Analyse-Werkzeuge.
      </p>

      <h2>1. Verantwortlicher</h2>
      <Address />

      <h2>2. Aufruf der Website (Hosting bei Vercel)</h2>
      <p>
        Die Website wird von Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA, bereitgestellt. Beim Aufruf
        speichert Vercel technisch notwendige Daten in Server-Protokollen: IP-Adresse, Datum und Uhrzeit, aufgerufene
        Adresse, übertragene Datenmenge, Browser und Betriebssystem. Das ist nötig, um die Seite auszuliefern und vor
        Angriffen zu schützen. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren und stabilen Betrieb
        (Art. 6 Abs. 1 lit. f DSGVO). Vercel löscht die Protokolle nach seinen eigenen Fristen.
      </p>

      <h2>3. Konto, Rezepte und Fotos (Supabase)</h2>
      <p>
        Für Anmeldung, Datenbank und Foto-Speicher nutzen wir Supabase (Supabase Inc., USA). Die Daten liegen in einem
        Rechenzentrum in {SITE.supabaseRegion}. Wir verarbeiten:
      </p>
      <ul>
        <li>E-Mail-Adresse und Passwort (das Passwort nur als verschlüsselter Hash, nie im Klartext)</li>
        <li>Benutzername und freiwilliger Anzeigename</li>
        <li>deine Rezepte, Fotos, Rezeptbücher und Freundschaften</li>
        <li>technische Anmeldedaten wie Zeitpunkt der Registrierung und der letzten Anmeldung</li>
      </ul>
      <p>
        Rechtsgrundlage ist die Erfüllung des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO): Ohne diese Daten können
        wir dir kein Konto und keine Rezeptsammlung anbieten.
      </p>

      <h2>4. Wer deine Daten sieht</h2>
      <ul>
        <li>
          <b>Benutzername und Anzeigename</b> sind für alle angemeldeten Nutzer sichtbar, damit Freunde dich finden
          können.
        </li>
        <li>
          <b>Rezepte und Fotos</b> siehst nur du. Freunde sehen sie erst, wenn du ein Rezeptbuch mit ihnen teilst, und
          dann nur die Rezepte in diesem Buch.
        </li>
        <li>
          <b>Deine E-Mail-Adresse</b> sieht kein anderer Nutzer.
        </li>
      </ul>

      <h2>5. E-Mails</h2>
      <p>
        Wir verschicken nur E-Mails, die für dein Konto nötig sind: Bestätigung der Registrierung und Zurücksetzen des
        Passworts. Der Versand läuft über Supabase
        {SITE.mailProvider ? ` und den E-Mail-Dienst ${SITE.mailProvider}` : ""}. Rechtsgrundlage ist Art. 6 Abs. 1
        lit. b DSGVO. Newsletter oder Werbung verschicken wir nicht.
      </p>

      {turnstileEnabled && (
        <>
          <h2>6. Schutz vor Spam (Cloudflare Turnstile)</h2>
          <p>
            Bei Anmeldung, Registrierung und „Passwort vergessen“ prüfen wir mit Cloudflare Turnstile (Cloudflare Inc.,
            101 Townsend St., San Francisco, CA 94107, USA), ob ein Mensch oder ein automatisches Programm das Formular
            nutzt. Dabei verarbeitet Cloudflare technische Daten wie IP-Adresse und Browser-Merkmale. Rechtsgrundlage ist
            unser berechtigtes Interesse, Missbrauch und Spam-Konten zu verhindern (Art. 6 Abs. 1 lit. f DSGVO).
          </p>
        </>
      )}

      <h2>{turnstileEnabled ? "7" : "6"}. Cookies und lokaler Speicher</h2>
      <p>
        Wir setzen nur technisch notwendige Cookies: Die Cookies mit dem Namen „sb-…“ halten dich angemeldet. Im lokalen
        Speicher deines Browsers merken wir uns deine Wahl zwischen hellem und dunklem Design. Beides ist für die von dir
        gewünschte Funktion unbedingt erforderlich und braucht keine Einwilligung (§ 25 Abs. 2 Nr. 2 TDDDG). Es gibt
        keine Tracking- oder Werbe-Cookies. Schriften liefern wir von unserem eigenen Server aus, es gibt keine
        Verbindung zu Google.
      </p>

      <h2>{turnstileEnabled ? "8" : "7"}. Links zu anderen Seiten</h2>
      <p>
        Bei Gerichtsideen gibt es einen Link zur Rezeptsuche bei Google. Erst wenn du darauf klickst, verlässt du{" "}
        {SITE.name}, und es gelten die Datenschutzbestimmungen des jeweiligen Anbieters.
      </p>

      <h2>{turnstileEnabled ? "9" : "8"}. Auftragsverarbeitung und Übermittlung in die USA</h2>
      <p>
        Mit Vercel und Supabase{turnstileEnabled ? " sowie Cloudflare" : ""} bestehen Verträge zur
        Auftragsverarbeitung nach Art. 28 DSGVO. Da die Anbieter ihren Sitz in den USA haben, kann ein Zugriff aus den
        USA nicht ausgeschlossen werden. Eine solche Übermittlung stützt sich auf den Angemessenheitsbeschluss zum
        EU-US Data Privacy Framework, soweit der Anbieter dort zertifiziert ist, und im Übrigen auf die
        EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).
      </p>

      <h2>{turnstileEnabled ? "10" : "9"}. Wie lange wir Daten speichern</h2>
      <p>
        Deine Konto-Daten, Rezepte und Fotos speichern wir, bis du dein Konto löschst. Das geht jederzeit selbst unter{" "}
        <Link href="/konto">Konto</Link> → „Konto löschen“. Dabei werden alle deine Daten sofort gelöscht. Reste in
        Sicherungskopien der Anbieter werden mit deren regulären Löschzyklen entfernt. Server-Protokolle löscht Vercel
        nach seinen eigenen Fristen.
      </p>

      <h2>{turnstileEnabled ? "11" : "10"}. Deine Rechte</h2>
      <p>Du hast das Recht auf</p>
      <ul>
        <li>Auskunft über deine gespeicherten Daten (Art. 15 DSGVO),</li>
        <li>Berichtigung falscher Daten (Art. 16 DSGVO),</li>
        <li>Löschung (Art. 17 DSGVO), direkt per „Konto löschen“,</li>
        <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
        <li>Datenübertragbarkeit (Art. 20 DSGVO), direkt per Export unter „Konto“,</li>
        <li>
          Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO).
        </li>
      </ul>
      <p>
        Schreib uns dafür einfach an <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Außerdem kannst du dich bei
        einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel bei der für uns zuständigen:{" "}
        {SITE.supervisoryAuthority}.
      </p>

      <h2>{turnstileEnabled ? "12" : "11"}. Pflicht zur Angabe und automatisierte Entscheidungen</h2>
      <p>
        Die Nutzung ist freiwillig. Ohne E-Mail-Adresse und Passwort kannst du aber kein Konto anlegen. Es gibt keine
        automatisierten Entscheidungen und kein Profiling im Sinne von Art. 22 DSGVO.
      </p>

      <h2>{turnstileEnabled ? "13" : "12"}. Datensicherheit</h2>
      <p>
        Wir schützen deine Daten mit verschlüsselter Übertragung (HTTPS), gehashten Passwörtern und
        Zugriffsregeln in der Datenbank, die jedem Nutzer nur seine eigenen und mit ihm geteilten Daten zeigen.
        Kein System im Internet ist vollständig sicher. Einen absoluten Schutz vor Angriffen, technischen Fehlern oder
        Datenverlust kann daher niemand garantieren. Wir empfehlen, wichtige Rezepte zusätzlich über die
        Export-Funktion selbst zu sichern.
      </p>

      <h2>{turnstileEnabled ? "14" : "13"}. Änderungen</h2>
      <p>
        Wir passen diese Datenschutzerklärung an, wenn sich die Website oder die Rechtslage ändert. Es gilt die jeweils
        hier veröffentlichte Fassung.
      </p>
    </LegalPage>
  );
}
