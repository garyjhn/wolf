import type { Partie } from "./partie"

/** Ce qui s'ajoute à la carte d'un joueur, loups compris. Secret, sauf le Maire. */

export const TOURS_DE_DUEL = 3
export const TOURS_IMMORTEL = 2
export const BLOCAGES_DE_LISA = 2

export type Paire = [string, string]

export interface Duel {
  ennemis: Paire
  /** Premier tour du duel. */
  debut: number
  /** Celui qui a fait éliminer l'autre à l'assemblée, et à quel tour. */
  gagnant: { joueur: string; tour: number } | null
}

export interface Lisa {
  joueur: string
  bloques: { joueur: string; tour: number }[]
}

type Vivants = Pick<Partie, "joueurs">
const enVie = (p: Vivants, id: string) => p.joueurs.some((j) => j.id === id && j.vivant)

export type EtatDuel =
  | { type: "en-cours"; numero: number }
  | { type: "immortel"; joueur: string }
  | { type: "marbella" }
  | { type: "fini" }

export function etatDuel(p: Partie): EtatDuel | null {
  if (!p.duel) return null
  const { ennemis, debut, gagnant } = p.duel
  if (gagnant) {
    const immortel = p.tour > gagnant.tour && p.tour <= gagnant.tour + TOURS_IMMORTEL
    return immortel ? { type: "immortel", joueur: gagnant.joueur } : { type: "fini" }
  }
  if (!ennemis.every((id) => enVie(p, id))) return { type: "fini" }
  const numero = p.tour - debut + 1
  if (numero <= TOURS_DE_DUEL) return { type: "en-cours", numero }
  return { type: numero === TOURS_DE_DUEL + 1 ? "marbella" : "fini" }
}

export const estImmortel = (p: Partie, id: string) => {
  const etat = etatDuel(p)
  return etat?.type === "immortel" && etat.joueur === id
}

/** Un ennemi vient d'être éliminé : si c'est à l'assemblée et dans les temps, l'autre gagne. */
export function duelApresMort(p: Partie, mort: string): Duel | null {
  if (!p.duel || p.phase !== "assemblee" || etatDuel(p)?.type !== "en-cours" || !p.duel.ennemis.includes(mort)) return p.duel
  const joueur = p.duel.ennemis[0] === mort ? p.duel.ennemis[1] : p.duel.ennemis[0]
  return { ...p.duel, gagnant: { joueur, tour: p.tour } }
}

export function sansVote(p: Partie): { joueur: string; raison: string }[] {
  const marbella: string[] = etatDuel(p)?.type === "marbella" ? p.duel!.ennemis : []
  const bloque = p.lisa?.bloques.find((b) => b.tour === p.tour)
  return [
    ...marbella.map((joueur) => ({ joueur, raison: "à Marbella" })),
    ...(bloque && !marbella.includes(bloque.joueur) ? [{ joueur: bloque.joueur, raison: "bloqué par Lisa" }] : []),
  ]
}
