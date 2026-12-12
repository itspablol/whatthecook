"use client";

import { useEffect, useRef } from "react";

// Cloudflare Turnstile (Spam-Schutz). Nur aktiv, wenn ein Site-Key eingetragen ist.
export const CAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let scriptPromise: Promise<void> | null = null;
function loadScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Turnstile konnte nicht geladen werden"));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

// Fügt dem Formular ein verstecktes Feld "cf-turnstile-response" hinzu.
export function Captcha() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!CAPTCHA_SITE_KEY) return;
    let id: string | undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !box.current || !window.turnstile) return;
      id = window.turnstile.render(box.current, { sitekey: CAPTCHA_SITE_KEY, language: "de" });
    });
    return () => {
      cancelled = true;
      if (id && window.turnstile) window.turnstile.remove(id);
    };
  }, []);
  if (!CAPTCHA_SITE_KEY) return null;
  return <div ref={box} className="min-h-[65px]" />;
}
