/**
 * Les Djamal : quelques joueurs isolés derrière un mur, le village devine leur réponse à chaque question.
 * Une erreur fait passer des villageois de l'autre côté. Plus personne au village : la quête est perdue.
 * Dès que les questions restantes ne peuvent plus vider le village, elle est gagnée (3 bonnes réponses sur 5).
 */
export const DJAMAL = "amours"

/** Les valeurs de départ, à changer ici ou pendant la partie dans /mj. */
export const REGLAGES = { isoles: 3, village: 9, questions: 5, passent: 3 }

export interface Djamal {
  tour: number
  isoles: number
  village: number
  questions: number
  /** Combien de villageois passent le mur à chaque erreur. */
  passent: number
  /** true : le village a deviné. */
  reponses: boolean[]
}

/** Au début, tous les joueurs en vie qui ne sont pas isolés sont au village. */
export function djamalDuTour(p: { tour: number; djamal?: Djamal; joueurs: { vivant: boolean }[] }): Djamal {
  if (p.djamal?.tour === p.tour) return p.djamal
  const vivants = p.joueurs.filter((j) => j.vivant).length
  const village = vivants > REGLAGES.isoles ? vivants - REGLAGES.isoles : REGLAGES.village
  return { ...REGLAGES, village, tour: p.tour, reponses: [] }
}

export function bilan(d: Djamal) {
  const passes = Math.min(d.village, d.reponses.filter((r) => !r).length * d.passent)
  const restants = d.village - passes
  const reste = d.questions - d.reponses.length
  const risque = d.village <= d.questions * d.passent
  const gagnee = reste <= 0 || (risque && restants > reste * d.passent)
  const issue: "gagnee" | "perdue" | null = restants === 0 ? "perdue" : gagnee ? "gagnee" : null
  return { isoles: d.isoles + passes, restants, question: Math.min(d.reponses.length + 1, d.questions), issue }
}
