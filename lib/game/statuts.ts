import type { Partie } from "./partie"

/** Ce qui s'ajoute à la carte d'un joueur, loups compris. Secret, sauf le Maire. */

export const TOURS_DE_DUEL = 3
export const TOURS_IMMORTEL = 2
export const BLOCAGES_DE_LISA = 2

export type Paire = [string, string]

export interface Duel {
  ennemis: Paire
  /** Tour de la première assemblée du duel. */
  debut: number
  /** Celui qui a fait éliminer l'autre à l'assemblée, et à quel tour. */
  gagnant: { joueur: string; tour: number } | null
}

export interface Lisa {
  joueur: string
  bloques: { joueur: string; tour: number }[]
}

const APRES_LE_VOTE = ["nuit", "reveil", "morts"]

/** Le duel se compte en assemblées, et il n'y en a pas au jour 1. */
export const prochaineAssemblee = (p: Pick<Partie, "tour" | "phase">) =>
  Math.max(2, APRES_LE_VOTE.includes(p.phase) ? p.tour + 1 : p.tour)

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
    // La nuit suit le vote : deux nuits et deux votes protégés, à partir de l'élimination.
    const dernier = gagnant.tour + TOURS_IMMORTEL
    const immortel = enVie(p, gagnant.joueur) && (p.tour < dernier || (p.tour === dernier && !APRES_LE_VOTE.includes(p.phase)))
    return immortel ? { type: "immortel", joueur: gagnant.joueur } : { type: "fini" }
  }
  if (!ennemis.every((id) => enVie(p, id))) return { type: "fini" }
  const numero = Math.max(1, p.tour - debut + 1)
  if (numero <= TOURS_DE_DUEL) return { type: "en-cours", numero }
  return { type: numero === TOURS_DE_DUEL + 1 ? "marbella" : "fini" }
}

/** Un ennemi battu puis revenu n'est plus lié à l'autre. */
export const estEnnemi = ({ duel, joueurs }: Partie, id: string) =>
  Boolean(duel?.ennemis.includes(id) && !(duel.gagnant && duel.gagnant.joueur !== id && enVie({ joueurs }, id)))

export const estImmortel = (p: Partie, id: string) => {
  const etat = etatDuel(p)
  return etat?.type === "immortel" && etat.joueur === id
}

/** Le Chad pas encore annoncé au mur : le vote vient de le désigner et la mort est passée. */
export function chadAAnnoncer(p: Partie): string | null {
  const gagnant = p.duel?.gagnant
  if (!gagnant || gagnant.tour !== p.tour || (p.phase !== "assemblee" && p.phase !== "vote")) return null
  return !p.annonce && p.chadVu !== p.tour && estImmortel(p, gagnant.joueur) ? gagnant.joueur : null
}

/** Un ennemi vient d'être éliminé : si c'est à l'assemblée et dans les temps, l'autre gagne. */
export function duelApresMort(p: Partie, mort: string): Duel | null {
  if (!p.duel || (p.phase !== "assemblee" && p.phase !== "vote") || etatDuel(p)?.type !== "en-cours" || !p.duel.ennemis.includes(mort)) return p.duel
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
