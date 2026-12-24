import "./mj.css"
import type { Metadata } from "next"
import { Entree } from "@/components/Entree"
import { Regie } from "@/components/Regie"
import { estMaitreDuJeu, etatAcces } from "@/lib/server/acces"

export const metadata: Metadata = { title: "Maître du jeu" }
export const dynamic = "force-dynamic"

export default async function Page() {
  if (await estMaitreDuJeu()) return <Regie />
  return <Entree ferme={etatAcces() === "ferme"} />
}
