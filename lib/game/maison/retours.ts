import type { Hasard } from "./ennemis"

/** Tours où un mort peut revenir. Indicatif : le présentateur décide. */
export const TOURS_RETOUR: readonly number[] = [3, 6]

/**
 * Tire la carte du joueur qui revient.
 *
 * `cartesDesMorts` contient la carte de chaque mort depuis le début de la partie. Ne jamais en retirer
 * une carte tirée : le village pourrait déduire le rôle du revenant de celles qui restent.
 */
export function tirerCarteDeRetour<Carte>(cartesDesMorts: readonly Carte[], hasard: Hasard = Math.random): Carte {
  if (cartesDesMorts.length === 0) throw new Error("Aucun mort : pas de carte à tirer")
  return cartesDesMorts[Math.floor(hasard() * cartesDesMorts.length)] as Carte
}
