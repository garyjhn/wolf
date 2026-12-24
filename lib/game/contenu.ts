import type { Quete, Role } from "./partie"

/**
 * Contenu proposé au début d'une nouvelle partie.
 * Les rôles et les quêtes de la soirée ne sont pas encore choisis : on les ajoute ici,
 * ou directement dans l'espace maître du jeu.
 */

/** Rôle donné à ceux qui n'en ont pas tiré d'autre. */
export const VILLAGEOIS = "villageois"

export const ROLES_DE_DEPART: readonly Role[] = [
  { id: "loup", nom: "Loup-garou", nombre: 3, texte: "Choisit une victime chaque nuit, avec les autres loups.", nuit: true },
]

export const QUETES_DE_DEPART: readonly Quete[] = []
