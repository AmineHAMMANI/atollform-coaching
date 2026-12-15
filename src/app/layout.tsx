import type { Metadata, Viewport } from "next";
// Polices du site de la salle (Anton pour les titres, Assistant pour le texte), auto-hébergées
import "@fontsource/anton/400.css";
import "@fontsource/assistant/400.css";
import "@fontsource/assistant/600.css";
import "@fontsource/assistant/700.css";
import "@fontsource/assistant/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Atoll Form Park Vitrolles — Coaching", template: "%s · Atoll Form Park" },
  description: "Salle de musculation et cardio à Vitrolles. Coaching personnalisé : programme, démos filmées sur nos machines et plan alimentaire dans l'appli.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.png", apple: "/logo.png" },
  appleWebApp: { capable: true, title: "Atoll Form", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#0b0b0b", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
