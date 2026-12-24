/**
 * Pires ennemis : deux joueurs tirés au sort la première nuit. Chacun a 3 tours pour faire
 * éliminer l'autre à l'assemblée. Un tour = une nuit, puis une assemblée ; le premier est le tour 1.
 */
export type Id = string
export type Paire = readonly [Id, Id]
/** Renvoie un nombre dans [0, 1[, comme Math.random. */
export type Hasard = () => number

export const TOURS_DE_DUEL = 3
export const TOURS_IMMORTEL = 2

export type Issue =
  | { type: "chad"; chad: Id; tour: number }
  | { type: "marbella"; tour: number }
  | { type: "annule"; tour: number }

export interface Duel {
  ennemis: Paire
  issue: Issue | null
}

const memePaire = (a: Paire, b: Paire) => a.includes(b[0]) && a.includes(b[1])

/** Tire deux joueurs parmi tous, loups compris, mais jamais exactement le couple d'amoureux. */
export function tirerEnnemis(joueurs: readonly Id[], amoureux: Paire | null, hasard: Hasard = Math.random): Duel {
  const paires = joueurs
    .flatMap((a, i) => joueurs.slice(i + 1).map((b): Paire => [a, b]))
    .filter((paire) => !amoureux || !memePaire(paire, amoureux))
  const ennemis = paires[Math.floor(hasard() * paires.length)]
  if (!ennemis) throw new Error("Pas assez de joueurs pour tirer deux ennemis")
  return { ennemis, issue: null }
}

export function ennemiDe(duel: Duel, joueur: Id): Id | null {
  const [a, b] = duel.ennemis
  return joueur === a ? b : joueur === b ? a : null
}

/** À appeler après chaque assemblée, avec le joueur éliminé par le vote et ceux encore en vie ensuite. */
export function apresAssemblee(duel: Duel, tour: number, elimine: Id | null, vivants: readonly Id[]): Duel {
  if (duel.issue) return duel
  const chad = elimine === null ? null : ennemiDe(duel, elimine)
  if (chad !== null && vivants.includes(chad)) return { ...duel, issue: { type: "chad", chad, tour } }
  if (!duel.ennemis.every((id) => vivants.includes(id))) return { ...duel, issue: { type: "annule", tour } }
  if (tour >= TOURS_DE_DUEL) return { ...duel, issue: { type: "marbella", tour } }
  return duel
}

/** À appeler après chaque nuit : un ennemi mort hors assemblée annule le duel. */
export function apresNuit(duel: Duel, tour: number, vivants: readonly Id[]): Duel {
  if (duel.issue || duel.ennemis.every((id) => vivants.includes(id))) return duel
  return { ...duel, issue: { type: "annule", tour } }
}

/** Le Chad est intouchable pendant les 2 nuits et les 2 assemblées qui suivent sa victoire. */
export function estImmortel(duel: Duel, joueur: Id, tour: number): boolean {
  const { issue } = duel
  return issue?.type === "chad" && issue.chad === joueur && tour > issue.tour && tour <= issue.tour + TOURS_IMMORTEL
}

/** À Marbella, on ne vote pas à l'assemblée suivante, mais on peut être éliminé. */
export function estAMarbella(duel: Duel, joueur: Id, tour: number): boolean {
  return duel.issue?.type === "marbella" && duel.ennemis.includes(joueur) && tour === duel.issue.tour + 1
}
