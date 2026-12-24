import { QUETES_DE_DEPART, ROLES_DE_DEPART, VILLAGEOIS } from "./contenu"
import { estPhase, TOUR, type Phase } from "./phases"

export interface Joueur {
  id: string
  nom: string
  vivant: boolean
  /** Id d'un rôle, « villageois », ou null avant la distribution. */
  role: string | null
}

export interface Role {
  id: string
  nom: string
  nombre: number
  texte: string
  /** Appelé par le maître du jeu pendant la nuit, dans l'ordre de la liste. */
  nuit: boolean
}

export interface Quete {
  id: string
  nom: string
  /** Trois lignes au maximum : l'écran donne les mots clés, pas le discours. */
  regle: string[]
  faite: boolean
}

/** `fin` est l'heure de fin quand le timer tourne ; `reste` compte quand il est en pause. */
export interface Timer {
  fin: number | null
  reste: number
}

export interface Carton {
  genre: "mots" | "jour"
  mots: string[]
  index: number
  /** Joueur qui s'éteint quand le carton se termine. */
  mort: string | null
}

export interface Partie {
  version: number
  phase: Phase
  tour: number
  joueurs: Joueur[]
  roles: Role[]
  quetes: Quete[]
  quete: string | null
  ecranQuete: "regle" | "timer"
  timer: Timer | null
  carton: Carton | null
  designe: string | null
  musique: boolean
}

export type Action =
  | { type: "suivant" }
  | { type: "phase"; phase: Phase }
  | { type: "carton"; mots: string[] }
  | { type: "carton-avancer" }
  | { type: "annoncer"; joueur: string }
  | { type: "designer"; joueur: string | null }
  | { type: "vivant"; joueur: string; vivant: boolean }
  | { type: "joueurs"; noms: string[] }
  | { type: "distribuer" }
  | { type: "role-joueur"; joueur: string; role: string | null }
  | { type: "role-enregistrer"; role: Role }
  | { type: "role-supprimer"; id: string }
  | { type: "quete-enregistrer"; quete: Quete }
  | { type: "quete-supprimer"; id: string }
  | { type: "quete-choisir"; id: string | null }
  | { type: "ecran-quete"; ecran: "regle" | "timer" }
  | { type: "timer-regler"; secondes: number }
  | { type: "timer-lancer" }
  | { type: "timer-pause" }
  | { type: "timer-ajouter"; secondes: number }
  | { type: "musique"; active: boolean }
  | { type: "nouvelle-partie" }

/** Une action impossible : le message est affiché tel quel au maître du jeu. */
export class ActionImpossible extends Error {}

export function nouvellePartie(): Partie {
  return {
    version: 0,
    phase: "ouverture",
    tour: 1,
    joueurs: [],
    roles: ROLES_DE_DEPART.map((r) => ({ ...r })),
    quetes: QUETES_DE_DEPART.map((q) => ({ ...q })),
    quete: null,
    ecranQuete: "regle",
    timer: null,
    carton: null,
    designe: null,
    musique: true,
  }
}

export interface Contexte {
  maintenant: number
  hasard: () => number
}

const texte = (valeur: unknown, max: number) => (typeof valeur === "string" ? valeur.trim().slice(0, max) : "")
const entier = (valeur: unknown, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(Number(valeur) || 0)))

export const resteDuTimer = (timer: Timer, maintenant: number) =>
  timer.fin === null ? timer.reste : Math.max(0, timer.fin - maintenant)

const cartonJour = (tour: number): Carton => ({ genre: "jour", mots: [`Jour ${tour}`], index: 0, mort: null })

/** Ferme l'annonce en cours. Une mort annoncée est appliquée, même si on saute les derniers mots. */
function fermerCarton(p: Partie): Partie {
  const mort = p.carton?.mort
  if (!mort) return { ...p, carton: null }
  return { ...p, carton: null, designe: null, joueurs: p.joueurs.map((j) => (j.id === mort ? { ...j, vivant: false } : j)) }
}

function allerA(p: Partie, phase: Phase): Partie {
  return { ...fermerCarton(p), phase, designe: null, timer: null, ecranQuete: "regle" }
}

function suivant(p: Partie): Partie {
  if (p.phase === "ouverture") return { ...allerA(p, TOUR[0]), carton: cartonJour(p.tour) }
  const i = (TOUR as readonly Phase[]).indexOf(p.phase)
  if (i < 0) throw new ActionImpossible("La partie est finie.")
  const phase = TOUR[i + 1]
  if (phase) return allerA(p, phase)
  return { ...allerA(p, TOUR[0]), tour: p.tour + 1, quete: null, carton: cartonJour(p.tour + 1) }
}

function trouver(p: Partie, id: string): Joueur {
  const joueur = p.joueurs.find((j) => j.id === id)
  if (!joueur) throw new ActionImpossible("Ce joueur n'est plus dans la partie.")
  return joueur
}

const majJoueur = (p: Partie, id: string, champs: Partial<Joueur>): Partie => {
  trouver(p, id)
  return { ...p, joueurs: p.joueurs.map((j) => (j.id === id ? { ...j, ...champs } : j)) }
}

function distribuer(p: Partie, hasard: () => number): Partie {
  const cartes = p.roles.flatMap((r) => Array<string>(r.nombre).fill(r.id))
  if (p.joueurs.length === 0) throw new ActionImpossible("Ajoute d'abord les joueurs.")
  if (cartes.length > p.joueurs.length)
    throw new ActionImpossible(`Il y a ${cartes.length} cartes pour ${p.joueurs.length} joueurs.`)
  while (cartes.length < p.joueurs.length) cartes.push(VILLAGEOIS)
  for (let i = cartes.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1))
    ;[cartes[i], cartes[j]] = [cartes[j]!, cartes[i]!]
  }
  return { ...p, joueurs: p.joueurs.map((j, i) => ({ ...j, role: cartes[i]! })) }
}

/** Remplace l'élément de même id, ou l'ajoute à la fin. */
const poser = <T extends { id: string }>(liste: T[], element: T): T[] =>
  liste.some((e) => e.id === element.id) ? liste.map((e) => (e.id === element.id ? element : e)) : [...liste, element]

export function appliquer(p: Partie, a: Action, { maintenant, hasard }: Contexte): Partie {
  switch (a.type) {
    case "suivant":
      return suivant(p)
    case "phase":
      if (!estPhase(a.phase)) throw new ActionImpossible("Phase inconnue.")
      return allerA(p, a.phase)
    case "carton": {
      const mots = Array.isArray(a.mots) ? a.mots.map((m) => texte(m, 40)).filter(Boolean).slice(0, 12) : []
      if (mots.length === 0) throw new ActionImpossible("Écris d'abord l'annonce.")
      return { ...p, carton: { genre: "mots", mots, index: 0, mort: null } }
    }
    case "carton-avancer": {
      if (!p.carton) return p
      if (p.carton.index + 1 < p.carton.mots.length) return { ...p, carton: { ...p.carton, index: p.carton.index + 1 } }
      return fermerCarton(p)
    }
    case "annoncer": {
      const { id, nom } = trouver(p, a.joueur)
      const debut = p.phase === "assemblee" ? ["Ce soir", "le village", "a choisi"] : ["Cette nuit", "le village", "a perdu"]
      return { ...p, carton: { genre: "mots", mots: [...debut, nom], index: 0, mort: id } }
    }
    case "designer":
      return { ...p, designe: a.joueur === null ? null : trouver(p, a.joueur).id }
    case "vivant":
      return majJoueur(p, a.joueur, { vivant: a.vivant === true })
    case "joueurs": {
      const noms = Array.isArray(a.noms) ? a.noms.map((n) => texte(n, 24)).filter(Boolean).slice(0, 30) : []
      if (new Set(noms).size < noms.length)
        throw new ActionImpossible("Deux joueurs ont le même prénom. Ajoute une initiale.")
      let numero = Math.max(0, ...p.joueurs.map((j) => Number(j.id.slice(1))))
      const joueurs = noms.map(
        (nom) => p.joueurs.find((j) => j.nom === nom) ?? { id: `j${++numero}`, nom, vivant: true, role: null },
      )
      const designe = joueurs.some((j) => j.id === p.designe) ? p.designe : null
      return { ...p, joueurs, designe }
    }
    case "distribuer":
      return distribuer(p, hasard)
    case "role-joueur":
      if (a.role !== null && a.role !== VILLAGEOIS && !p.roles.some((r) => r.id === a.role))
        throw new ActionImpossible("Ce rôle n'existe plus.")
      return majJoueur(p, a.joueur, { role: a.role })
    case "role-enregistrer": {
      const id = texte(a.role?.id, 60)
      const nom = texte(a.role?.nom, 40)
      if (!id || id === VILLAGEOIS || !nom) throw new ActionImpossible("Donne un nom au rôle.")
      const role: Role = {
        id,
        nom,
        nombre: entier(a.role.nombre, 0, 30),
        texte: texte(a.role.texte, 300),
        nuit: a.role.nuit === true,
      }
      return { ...p, roles: poser(p.roles, role) }
    }
    case "role-supprimer":
      return {
        ...p,
        roles: p.roles.filter((r) => r.id !== a.id),
        joueurs: p.joueurs.map((j) => (j.role === a.id ? { ...j, role: null } : j)),
      }
    case "quete-enregistrer": {
      const id = texte(a.quete?.id, 60)
      const nom = texte(a.quete?.nom, 60)
      if (!id || !nom) throw new ActionImpossible("Donne un nom à la quête.")
      const regle = Array.isArray(a.quete.regle) ? a.quete.regle.map((l) => texte(l, 90)).filter(Boolean).slice(0, 3) : []
      return { ...p, quetes: poser(p.quetes, { id, nom, regle, faite: a.quete.faite === true }) }
    }
    case "quete-supprimer":
      return { ...p, quetes: p.quetes.filter((q) => q.id !== a.id), quete: p.quete === a.id ? null : p.quete }
    case "quete-choisir":
      if (a.id !== null && !p.quetes.some((q) => q.id === a.id)) throw new ActionImpossible("Cette quête n'existe plus.")
      return { ...p, quete: a.id, ecranQuete: "regle", timer: null }
    case "ecran-quete":
      return { ...p, ecranQuete: a.ecran === "timer" ? "timer" : "regle" }
    case "timer-regler": {
      const secondes = entier(a.secondes, 0, 5999)
      if (secondes === 0) throw new ActionImpossible("Choisis une durée.")
      return { ...p, timer: { fin: null, reste: secondes * 1000 }, ecranQuete: "timer" }
    }
    case "timer-lancer":
      if (!p.timer) throw new ActionImpossible("Choisis d'abord une durée.")
      if (p.timer.fin !== null) return p
      return { ...p, ecranQuete: "timer", timer: { ...p.timer, fin: maintenant + p.timer.reste } }
    case "timer-pause":
      return p.timer ? { ...p, timer: { fin: null, reste: resteDuTimer(p.timer, maintenant) } } : p
    case "timer-ajouter": {
      if (!p.timer) return p
      const reste = resteDuTimer(p.timer, maintenant) + entier(a.secondes, 0, 600) * 1000
      return { ...p, timer: { reste, fin: p.timer.fin === null ? null : maintenant + reste } }
    }
    case "musique":
      return { ...p, musique: a.active === true }
    case "nouvelle-partie":
      return {
        ...nouvellePartie(),
        version: p.version,
        musique: p.musique,
        roles: p.roles,
        joueurs: p.joueurs.map((j) => ({ ...j, vivant: true, role: null })),
        quetes: p.quetes.map((q) => ({ ...q, faite: false })),
      }
    default:
      throw new ActionImpossible("Action inconnue.")
  }
}
