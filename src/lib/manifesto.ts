import type { MetadataRoute } from "next";

// Base comum aos dois apps instaláveis: o site (/) e o painel (/admin).
export const manifestoBase = {
  lang: "pt-BR",
  display: "standalone",
  background_color: "#050505",
  theme_color: "#050505",
  icons: [
    { src: "/logo-192.png", sizes: "192x192", type: "image/png" },
    { src: "/logo-512.png", sizes: "512x512", type: "image/png" },
    // Android recorta o ícone: esta versão tem margem para a logo não ser cortada.
    { src: "/logo-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
} satisfies MetadataRoute.Manifest;
