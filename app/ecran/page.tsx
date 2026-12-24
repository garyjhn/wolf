import type { Metadata } from "next"
import { Ecran } from "@/components/Ecran"

export const metadata: Metadata = { title: "Loup-Garou, l'écran" }

/** Écran projeté, piloté depuis /mj. `?retour` l'affiche en petit dans /mj, sans son ni bouton. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <Ecran retour={(await searchParams).retour !== undefined} />
}
