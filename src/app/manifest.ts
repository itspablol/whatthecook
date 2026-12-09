import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WhatTheCook – Was koche ich heute?",
    short_name: "WhatTheCook",
    description: "Rezepte sammeln und per Zufall Kochideen bekommen.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8ff",
    theme_color: "#8b3fd9",
    lang: "de",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
