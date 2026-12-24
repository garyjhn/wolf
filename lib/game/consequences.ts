import type { Fin, Partie } from "./partie"
import { estImmortel } from "./statuts"

/** Ce qu'une mort entraîne. Le site le fait ou le propose, le maître du jeu peut toujours corriger. */

/** L'amoureux qui meurt de chagrin avec `mort`. Un joueur immortel survit. */
export function mortDeChagrin(p: Partie, mort: string): string | null {
  if (!p.amoureux?.includes(mort)) return null
  const autre = p.amoureux[0] === mort ? p.amoureux[1] : p.amoureux[0]
  return p.joueurs.some((j) => j.id === autre && j.vivant) && !estImmortel(p, autre) ? autre : null
}

/** Le camp qui vient de gagner, ou null si la partie continue ou si les rôles ne sont pas tous connus. */
export function vainqueur(p: Partie): Fin | null {
  if (p.tour === 0 || p.joueurs.some((j) => j.role === null)) return null
  const vivants = p.joueurs.filter((j) => j.vivant)
  if (vivants.length === 0) return null
  const loups = vivants.filter((j) => j.role === "loup").length
  if (loups === 0) return "village"
  // Un loup et un villageois amoureux forment leur propre camp : ils gagnent seuls, à deux.
  const amants = vivants.filter((j) => p.amoureux?.includes(j.id))
  if (amants.length === 2 && amants.filter((j) => j.role === "loup").length === 1) return vivants.length === 2 ? "amoureux" : null
  return loups >= vivants.length - loups ? "loups" : null
}

export const maireMort = (p: Partie) => p.joueurs.find((j) => j.id === p.maire && !j.vivant)
