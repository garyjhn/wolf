import "./players.css"
import type { Metadata } from "next"
import { Telephone } from "@/components/Telephone"

export const metadata: Metadata = { title: "Ta carte" }

/** Le téléphone d'un joueur : il choisit son prénom, puis découvre sa carte quand l'écran l'appelle. */
export default function Page() {
  return <Telephone />
}
