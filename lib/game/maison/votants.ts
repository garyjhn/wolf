import { estAMarbella, type Duel, type Id } from "./ennemis"

/** Tours où une pré-assemblée élit l'Idiot du village. Indicatif : le présentateur décide. */
export const TOURS_IDIOT: readonly number[] = [2, 4]

export interface Idiot {
  joueur: Id
  tour: number
}

/** Joueurs vivants qui ont le droit de voter à l'assemblée de ce tour. */
export function votants(vivants: readonly Id[], tour: number, idiots: readonly Idiot[], duel: Duel | null): Id[] {
  return vivants.filter(
    (id) =>
      !idiots.some((idiot) => idiot.joueur === id && idiot.tour === tour) && !(duel && estAMarbella(duel, id, tour)),
  )
}
