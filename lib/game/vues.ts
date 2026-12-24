import { FIN, type Plan } from "../soiree/deroule"
import { morceau } from "../soiree/musique"
import { plansDe, type Camp, type Partie, type Timer } from "./partie"

/** Ce que l'écran projeté reçoit. Aucun rôle, et rien de ce qui n'est pas encore annoncé. */
export interface VueEcran {
  version: number
  plan: Plan
  joueurs: { id: string; nom: string; vivant: boolean }[]
  annonce: { nom: string; quand: string; camp: Camp | null } | null
  grille: string[]
  grilleCachee: boolean
  timer: Timer | null
  /** Moment musical (voir lib/soiree/musique.ts), ou "" pour le silence. */
  morceau: string
}

export function planEnCours(p: Partie): Plan {
  if (p.fin) return FIN[p.fin]
  if (p.carton) return { type: "carton", texte: p.carton.mots[p.carton.index] ?? "" }
  if (p.village) return { type: "village", titre: "Le village" }
  const liste = plansDe(p)
  return liste[Math.min(p.v, liste.length - 1)]!
}

export function vueEcran(p: Partie): VueEcran {
  const plan = planEnCours(p)
  const mort = p.annonce && p.joueurs.find((j) => j.id === p.annonce!.joueur)
  return {
    version: p.version,
    plan,
    joueurs: p.joueurs.map(({ id, nom, vivant }) => ({ id, nom, vivant })),
    annonce: mort ? { nom: mort.nom, quand: p.annonce!.quand, camp: p.annonce!.camp } : null,
    // Cachés à l'écran, les objets ne partent pas non plus sur le réseau.
    grille: plan.type === "grille" ? p.grille.map((objet) => (p.grilleCachee ? "" : objet)) : [],
    grilleCachee: p.grilleCachee,
    timer: p.phase === "quete" ? p.timer : null,
    morceau: p.musique ? morceau(p.phase, plan, Boolean(mort), Boolean(p.fin)) : "",
  }
}
