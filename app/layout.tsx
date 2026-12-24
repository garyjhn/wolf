import type { Metadata, Viewport } from "next"
import { Jost, Old_Standard_TT, Stint_Ultra_Condensed } from "next/font/google"
import type { ReactNode } from "react"
import "@/design/tokens.css"
import "./globals.css"

const titre = Stint_Ultra_Condensed({ weight: "400", subsets: ["latin"], variable: "--police-titre" })
const gravure = Old_Standard_TT({ weight: "700", subsets: ["latin"], variable: "--police-gravure" })
const corps = Jost({ subsets: ["latin"], variable: "--police-texte" })

export const metadata: Metadata = { title: "Loup-Garou", robots: { index: false, follow: false } }
export const viewport: Viewport = { themeColor: "#060a13", viewportFit: "cover" }

export default function Racine({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${titre.variable} ${gravure.variable} ${corps.variable}`}>
      <body>{children}</body>
    </html>
  )
}
