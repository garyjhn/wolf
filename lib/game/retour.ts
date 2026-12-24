import type { Joueur, Partie } from "./partie"

/**
 * La quête des morts, à la fin de la nuit 3 : le gagnant revient en vie avec la carte d'un mort, tirée au sort.
 * Tout est secret, sauf le prénom de celui qui revient.
 */

/** Une vie terminée. `tiree` : la carte reçue au retour, qui existait déjà dans le tirage. */
export interface Vie {
  role: string | null
  mort?: string
  rang?: number
  tiree?: string
}

export interface Retour {
  joueur: string
  gagnant: string
  tour: number
  /** Vrai quand le revenant, devenu Cupidon, a désigné son couple. */
  couple?: boolean
  /** Ce que le retour a changé, pour pouvoir l'annuler. */
  avant: { joueur: Joueur } & Pick<Partie, "amoureux" | "duel" | "maire" | "lisa">
}

type Vivants = Pick<Partie, "joueurs">
const viesDe = (j: Joueur): Vie[] => [...(j.vies ?? []), j]

/** Les cartes réellement distribuées : une carte tirée au retour est une copie, elle ne compte pas deux fois. */
const originales = (vies: Vie[]) => vies.filter((v) => v.role !== null && v.role !== v.tiree).map((v) => v.role!)
export const cartesDonnees = (p: Vivants) => p.joueurs.flatMap((j) => originales(viesDe(j)))

/** Les cartes de tous les morts depuis le début, y compris celle de quelqu'un qui est revenu. */
export const cartesDesMorts = (p: Vivants) => p.joueurs.flatMap((j) => originales(j.vivant ? (j.vies ?? []) : viesDe(j)))

export const dejaLoup = (j: Joueur) => viesDe(j).some((v) => v.role === "loup")

/** Les morts, du premier au dernier. À égalité dans la quête, le premier l'emporte. */
export const lesMorts = (p: Vivants) => p.joueurs.filter((j) => !j.vivant).sort((a, b) => (a.rang ?? 0) - (b.rang ?? 0))

export const prochainRang = (p: Vivants) => 1 + Math.max(0, ...p.joueurs.flatMap(viesDe).map((v) => v.rang ?? 0))

/** Le revenant découvre sa carte la nuit qui suit son retour, s'il est encore en vie. */
export const revenantAReveiller = (p: Partie): Joueur | undefined =>
  p.retour && p.tour === p.retour.tour + 1 ? p.joueurs.find((j) => j.id === p.retour!.joueur && j.vivant) : undefined

/** Un revenant Cupidon ne rejoue que s'il ne reste personne du premier couple. */
export const cupidonRejoue = (p: Partie) =>
  revenantAReveiller(p)?.role === "cupidon" && (Boolean(p.retour?.couple) || !p.joueurs.some((j) => j.vivant && p.amoureux?.includes(j.id)))

/** Le joueur revient sans ses anciens liens. */
export function faireRevenir(p: Partie, joueur: Joueur, gagnant: string, carte: string): Partie {
  const { id, nom, role, mort, rang, tiree, vies = [] } = joueur
  const { amoureux, duel, maire, lisa } = p
  // Celui qui a gagné contre lui garde son immortalité.
  const gardeDuel = !duel?.ennemis.includes(id) || (duel.gagnant && duel.gagnant.joueur !== id)
  return {
    ...p,
    joueurs: p.joueurs.map((j) => (j.id === id ? { id, nom, vivant: true, role: carte, tiree: carte, vies: [...vies, { role, mort, rang, tiree }] } : j)),
    amoureux: amoureux?.includes(id) ? null : amoureux,
    duel: gardeDuel ? duel : null,
    maire: maire === id ? null : maire,
    lisa: lisa?.joueur === id ? null : lisa,
    retour: { joueur: id, gagnant, tour: p.tour, avant: { joueur, amoureux, duel, maire, lisa } },
  }
}

/** Défait le retour. Ce qui a été décidé depuis reste, sauf le couple désigné par le revenant. */
export function annulerRetour(p: Partie): Partie {
  if (!p.retour) return p
  const { joueur, avant } = p.retour
  const actuel = p.joueurs.find((j) => j.id === joueur)
  // Ses liens d'après le retour partent avec lui.
  const sansLui = <T>(valeur: T | null, lie: (v: T) => boolean, ancien: T | null) => (valeur && !lie(valeur) ? valeur : ancien)
  return {
    ...p,
    joueurs: p.joueurs.map((j) => (j.id === joueur ? { ...avant.joueur, nom: j.nom } : j)),
    amoureux: actuel?.role === "cupidon" ? avant.amoureux : sansLui(p.amoureux, (a) => a.includes(joueur), avant.amoureux),
    duel: sansLui(p.duel, (d) => d.ennemis.includes(joueur), avant.duel),
    maire: sansLui(p.maire, (m) => m === joueur, avant.maire),
    lisa: sansLui(p.lisa, (l) => l.joueur === joueur, avant.lisa),
    annonce: [p.annonce?.joueur, p.annonce?.chagrin, p.annonce?.avec].includes(joueur) ? null : p.annonce,
    retour: null,
  }
}
