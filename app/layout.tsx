import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/600.css";
import "@fontsource/old-standard-tt/700.css";
import "@fontsource/stint-ultra-condensed/400.css";
import "../design/tokens.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Loup-Garou",
  description: "La soirée Loup-Garou",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#060a13" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
