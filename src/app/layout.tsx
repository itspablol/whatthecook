import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import Link from "next/link";
import { createClient, getUserId } from "@/lib/supabase/server";
import { ThemeToggle, themeScript } from "@/components/ThemeToggle";
import { Footer } from "@/components/Footer";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = DM_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WhatTheCook – Was koche ich heute?",
  description: "Rezepte sammeln, in Rezeptbüchern ordnen, mit Freunden teilen und per Zufall Kochideen bekommen.",
  appleWebApp: { capable: true, title: "WhatTheCook", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#8b3fd9",
};

async function PendingBadge({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("friendships")
    .select("*", { count: "exact", head: true })
    .eq("addressee_id", userId)
    .eq("status", "pending");
  if (!count) return null;
  return <span className="ml-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-white">{count}</span>;
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const userId = await getUserId();
  const link = "rounded-full px-3 py-1.5 hover:bg-soft hover:text-brand";
  return (
    <html lang="de" className={`${display.variable} ${body.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-10 border-b border-line bg-bg/85 backdrop-blur">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-1 gap-y-2 px-4 py-3 text-sm">
            <Link href="/" className="mr-auto bg-gradient-to-r from-brand to-accent bg-clip-text font-display text-xl font-extrabold text-transparent">
              WhatTheCook
            </Link>
            {userId && (
              <>
                <Link href="/rezepte" className={link}>Rezepte</Link>
                <Link href="/buecher" className={link}>Bücher</Link>
                <Link href="/freunde" className={link}>
                  Freunde
                  <PendingBadge userId={userId} />
                </Link>
                <Link href="/rezepte/neu" className="btn btn-primary ml-1 !px-3 !py-1.5">+ Rezept</Link>
              </>
            )}
            <span className="ml-2 flex items-center gap-2">
              <ThemeToggle />
              {userId && (
                <Link href="/konto" title="Mein Konto" className="rounded-full px-2 py-1 text-xs text-muted hover:bg-soft hover:text-brand">
                  👤 Konto
                </Link>
              )}
            </span>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
