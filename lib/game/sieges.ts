import { ETAPES } from "../soiree/deroule"
import type { Partie } from "./partie"

/**
 * Le téléphone qui tient un prénom (page /players).
 * `jeton` vide : les maîtres du jeu ont ouvert le prénom, le premier téléphone qui le touche le prend.
 */
export interface Siege {
  jeton: string
  pret: boolean
}

const PRESENTATION = ETAPES.findIndex((e) => e.phase === "presentation")
const rang = (p: Partie) => ETAPES.findIndex((e) => e.phase === p.phase && e.tour === p.tour)

/** Le joueur de cette place a-t-il été appelé au mur ? C'est ce qui débloque sa carte sur son téléphone. */
export const aEteAppele = (p: Partie, place: number) => rang(p) > PRESENTATION || (rang(p) === PRESENTATION && p.v > place)

export const revelationCommencee = (p: Partie) => aEteAppele(p, 0)

/** L'écran affiche son portrait en ce moment. */
export const estAppele = (p: Partie, place: number) => p.phase === "presentation" && p.v === place + 1

export const siegeDe = (p: Partie, jeton: string): string | undefined =>
  jeton ? Object.keys(p.sieges ?? {}).find((id) => p.sieges![id]!.jeton === jeton) : undefined

export const nombreDePrets = (p: Partie) => p.joueurs.filter((j) => p.sieges?.[j.id]?.pret).length
