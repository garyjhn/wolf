import type { Partie, Quete, Timer } from "./partie"
import type { Phase } from "./phases"

/** Ce que l'écran projeté reçoit. Aucun rôle, et rien de ce qui n'est pas encore annoncé. */
export interface VueEcran {
  version: number
  phase: Phase
  tour: number
  joueurs: { id: string; nom: string; vivant: boolean }[]
  designe: string | null
  carton: { genre: "mots" | "jour"; mot: string; index: number; dernier: boolean } | null
  quete: Pick<Quete, "nom" | "regle"> | null
  ecranQuete: "regle" | "timer"
  timer: Timer | null
  musique: boolean
}

export function vueEcran(p: Partie): VueEcran {
  const quete = p.phase === "quete" ? p.quetes.find((q) => q.id === p.quete) : undefined
  return {
    version: p.version,
    phase: p.phase,
    tour: p.tour,
    joueurs: p.joueurs.map(({ id, nom, vivant }) => ({ id, nom, vivant })),
    designe: p.designe,
    carton: p.carton && {
      genre: p.carton.genre,
      mot: p.carton.mots[p.carton.index] ?? "",
      index: p.carton.index,
      dernier: p.carton.index === p.carton.mots.length - 1,
    },
    quete: quete ? { nom: quete.nom, regle: quete.regle } : null,
    ecranQuete: p.ecranQuete,
    timer: p.phase === "quete" ? p.timer : null,
    musique: p.musique,
  }
}
