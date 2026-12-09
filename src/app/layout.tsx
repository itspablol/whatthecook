import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { getUserId } from "@/lib/supabase/server";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WhatTheCook – Was koche ich heute?",
  description: "Rezepte sammeln und per Zufall Kochideen bekommen.",
  appleWebApp: { capable: true, title: "WhatTheCook", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const userId = await getUserId();
  return (
    <html lang="de" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-stone-200 bg-white/80 backdrop-blur dark:border-stone-800 dark:bg-stone-950/80">
          <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm">
            <Link href="/" className="mr-auto text-base font-bold text-orange-600">
              🍳 WhatTheCook
            </Link>
            {userId && (
              <>
                <Link href="/rezepte" className="hover:text-orange-600">Bibliothek</Link>
                <Link href="/rezepte/neu" className="hover:text-orange-600">+ Rezept</Link>
                <form action="/auth/signout" method="post">
                  <button className="text-stone-500 hover:text-orange-600">Abmelden</button>
                </form>
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
