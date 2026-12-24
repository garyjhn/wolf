import "@fontsource/abril-fatface/400.css";
import "@fontsource/bahiana/400.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "../design/tokens.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Veille } from "@/components/Veille";

export const metadata: Metadata = {
  title: "Loup-Garou",
  description: "La soirée Loup-Garou",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Veille />
        {children}
      </body>
    </html>
  );
}
