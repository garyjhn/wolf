import type { Quete, Role } from "./partie"

/**
 * Contenu proposé au début d'une nouvelle partie. Tout se change aussi dans l'espace maître du jeu.
 * L'ordre des rôles est l'ordre d'appel pendant la nuit.
 */

/** Rôle donné à ceux qui n'en ont pas tiré d'autre. */
export const VILLAGEOIS = "villageois"

export const ROLES_DE_DEPART: readonly Role[] = [
  {
    id: "cupidon",
    nom: "Cupidon",
    nombre: 1,
    texte: "La première nuit, il désigne deux amoureux. Si l'un meurt, l'autre aussi.",
    nuit: "premiere",
    origine: "depart",
  },
  {
    id: "voyante",
    nom: "Voyante",
    nombre: 1,
    texte: "Chaque nuit, elle découvre le rôle d'un joueur.",
    nuit: "chaque",
    origine: "quete",
  },
  {
    id: "loup",
    nom: "Loup-garou",
    nombre: 3,
    texte: "Chaque nuit, les loups choisissent ensemble un joueur à éliminer.",
    nuit: "chaque",
    origine: "depart",
  },
  {
    id: "sorciere",
    nom: "Sorcière",
    nombre: 1,
    texte: "Une potion pour sauver, une pour tuer, chacune utilisable une fois.",
    nuit: "chaque",
    origine: "quete",
  },
  {
    id: "petite-fille",
    nom: "Petite fille",
    nombre: 1,
    texte: "Elle peut espionner les loups pendant leur conseil. On ne l'appelle pas.",
    nuit: "jamais",
    origine: "quete",
  },
]

/** Pas encore choisies. */
export const QUETES_DE_DEPART: readonly Quete[] = []
