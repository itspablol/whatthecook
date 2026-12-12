import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-6 text-xs text-muted">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <Link href="/impressum" className="hover:text-brand">Impressum</Link>
        <Link href="/datenschutz" className="hover:text-brand">Datenschutz</Link>
        <Link href="/nutzungsbedingungen" className="hover:text-brand">Nutzungsbedingungen</Link>
        <a href={`mailto:${SITE.email}`} className="hover:text-brand">Kontakt</a>
      </div>
    </footer>
  );
}
