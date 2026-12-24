import { Ecran } from "@/components/Ecran"

/** Écran projeté. `?retour` l'affiche en petit dans l'espace maître du jeu, sans son ni bouton. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <Ecran retour={(await searchParams).retour !== undefined} />
}
