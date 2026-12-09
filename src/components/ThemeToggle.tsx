"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getTheme(): Theme {
  return (localStorage.getItem("theme") as Theme) || "system";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "system" as Theme);
  const next: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
  const label: Record<Theme, string> = { system: "🖥️ Auto", light: "☀️ Hell", dark: "🌙 Dunkel" };

  return (
    <button
      type="button"
      title="Hell/Dunkel umschalten"
      className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-brand hover:text-brand"
      onClick={() => {
        const t = next[theme];
        localStorage.setItem("theme", t);
        apply(t);
        listeners.forEach((l) => l());
      }}
    >
      {label[theme]}
    </button>
  );
}

// Läuft vor dem ersten Zeichnen, damit die Seite nicht kurz hell aufblitzt.
export const themeScript = `(function(){try{var t=localStorage.getItem('theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;
