import { EXPLICATIONS } from "../soiree/explications"
import { ETAPES, plans, plansDeQuete, portraits, type Phase, type Plan } from "../soiree/deroule"
import { mortDeChagrin } from "./consequences"
import { ROLES_DE_DEPART, VILLAGEOIS } from "./contenu"
import { appelsDeNuit, type Appel } from "./nuit"
import { QUETES, type Quete } from "./quetes"
import { revelationCommencee, siegeDe, type Siege } from "./sieges"
import { annulerRetour, cartesDesMorts, cartesDonnees, cupidonRejoue, dejaLoup, faireRevenir, prochainRang, type Retour, type Vie } from "./retour"
import { BLOCAGES_DE_LISA, duelApresMort, estImmortel, prochaineAssemblee, sansVote, type Duel, type Lisa, type Paire } from "./statuts"

export interface Joueur {
  id: string
  nom: string
  vivant: boolean
  /** Id d'un rôle, « villageois », ou null avant la distribution. */
  role: string | null
  /** Quand et comment il est mort, pour /mj. */
  mort?: string
  /** Sa place dans l'ordre des morts. */
  rang?: number
  /** La carte tirée en revenant d'entre les morts, et ses vies d'avant. */
  tiree?: string
  vies?: Vie[]
}

export interface Role {
  id: string
  nom: string
  nombre: number
  texte: string
  /** Quand le maître du jeu l'appelle, dans l'ordre de la liste. */
  nuit: "chaque" | "premiere" | "jamais"
  /** Distribué au départ, ou gagné par le village en réussissant une quête. */
  origine: "depart" | "quete"
}

/** `finA` est l'heure de fin quand le chrono tourne ; `resteMs` compte quand il est en pause. */
export interface Timer {
  finA: number | null
  resteMs: number
}

export type Camp = "loups" | "village"
export type Fin = Camp | "amoureux"

/** Une mort à l'écran. Le camp reste caché jusqu'à ce que le maître du jeu le révèle. */
export interface Annonce {
  joueur: string
  quand: string
  camp: Camp | null
  /** L'amoureux mort de chagrin, que l'écran n'a pas encore annoncé. */
  chagrin?: string
  /** Pendant l'annonce du chagrin : celui dont la mort l'a causé. */
  avec?: string
}

export interface Partie {
  version: number
  phase: Phase
  /** 0 avant le premier jour. */
  tour: number
  /** Plan affiché dans l'étape (lib/soiree/deroule.ts). */
  v: number
  fin: Fin | null
  joueurs: Joueur[]
  roles: Role[]
  quetes: Quete[]
  /** tour -> quête choisie */
  quetesDuTour: Record<number, string>
  /** Objets de la quête, dans l'ordre tiré au sort. */
  grille: string[]
  grilleCachee: boolean
  timer: Timer | null
  /** Annonce libre, un mot après l'autre sur fond noir. */
  carton: { mots: string[]; index: number } | null
  annonce: Annonce | null
  /** Le village montré par-dessus le plan en cours. */
  village: boolean
  /** Slide d'explication montré par-dessus tout le reste, qui revient intact ensuite. */
  explication?: number | null
  musique: boolean
  maire: string | null
  lisa: Lisa | null
  duel: Duel | null
  amoureux: Paire | null
  /** Le mort revenu en jeu (lib/game/retour.ts). */
  retour?: Retour | null
  /** Les notes des maîtres du jeu pour la quête des morts. */
  noteMorts?: string
  /** tour -> la quête a été gagnée ou perdue. */
  resultats?: Record<number, boolean>
  /** La vidéo du quiz : `n` compte les lancements, `joue` la demande à l'écran. */
  video?: { n: number; tour: number; joue: boolean }
  /** Le projecteur a la vidéo sous la main. */
  videoPrete?: boolean
  /** Ce qui empêche le projecteur de la jouer : il attend un appui, ou il ne lit pas le fichier. */
  videoSouci?: "son" | "fichier" | null
  /** L'écran du Chad est affiché. */
  chad?: boolean
  /** Le tour du duel déjà annoncé au mur, pour ne le proposer qu'une fois. */
  chadVu?: number
  /** Les tours où le rôle gagné a déjà été donné. */
  recompenses?: number[]
  /** joueur -> le téléphone qui le tient (lib/game/sieges.ts). */
  sieges?: Record<string, Siege>
}

export type Action =
  /** `de` : la position vue au moment de toucher le bouton (voir `position`). */
  | { type: "suivant"; de?: string }
  | { type: "precedent"; de?: string }
  | { type: "etape"; phase: Phase; tour: number }
  | { type: "fin"; camp: Fin | null }
  | { type: "village"; visible: boolean }
  | { type: "chad"; visible: boolean }
  | { type: "video"; lancer: boolean }
  | { type: "video-prete"; prete: boolean; souci?: "son" | "fichier" | null }
  /** `rang: null` termine les explications. */
  | { type: "explication"; rang: number | null }
  | { type: "carton"; mots: string[] }
  | { type: "carton-avancer"; de?: string }
  | { type: "annoncer"; joueur: string }
  | { type: "reveler"; camp: Camp }
  | { type: "annonce-fermer"; de?: string }
  | { type: "vivant"; joueur: string; vivant: boolean }
  | { type: "joueurs"; noms: string[] }
  | { type: "distribuer" }
  | { type: "role-joueur"; joueur: string; role: string | null }
  /** `joueur: null` tire au sort parmi les simples villageois en vie. */
  | { type: "gagner-role"; role: string; joueur: string | null }
  /** `joueur` : qui revient, le gagnant ou celui qu'il choisit s'il a été loup. `carte: null` la tire au sort. */
  | { type: "revenir"; gagnant: string; joueur: string; carte: string | null }
  | { type: "revenir-annuler" }
  | { type: "maire"; joueur: string | null }
  | { type: "lisa"; joueur: string | null }
  | { type: "lisa-bloquer"; joueur: string | null }
  /** `paire: null` efface les ennemis, « hasard » les tire au sort parmi les vivants. */
  | { type: "ennemis"; paire: Paire | "hasard" | null }
  | { type: "amoureux"; paire: Paire | null }
  | { type: "role-enregistrer"; role: Role }
  | { type: "role-supprimer"; id: string }
  | { type: "quete-enregistrer"; quete: Quete }
  | { type: "quete-noter"; id: string; texte: string }
  | { type: "quete-supprimer"; id: string }
  | { type: "quete-choisir"; id: string }
  | { type: "quete-resultat"; gagnee: boolean }
  | { type: "grille"; cachee: boolean }
  | { type: "timer-lancer"; secondes: number }
  | { type: "timer-reprendre" }
  | { type: "timer-pause" }
  | { type: "timer-ajouter"; secondes: number }
  | { type: "timer-retirer" }
  | { type: "musique"; active: boolean }
  | { type: "nouvelle-partie" }
  | { type: "siege-prendre"; joueur: string; jeton: string }
  | { type: "siege-pret"; jeton: string; pret: boolean }
  | { type: "siege-lacher"; jeton: string }
  /** Par les maîtres du jeu : le prénom peut être repris par un autre téléphone. */
  | { type: "siege-liberer"; joueur: string }

/** L'identifiant de ses notes, à côté de celles des quêtes du jour. */
export const QUETE_DES_MORTS = "morts"

/** Un slide d'explication, dans l'étape des règles ou par-dessus tout le reste. */
export const slideEnCours = (p: Partie): number | null => p.explication ?? (p.phase === "regles" && !p.fin && !p.carton && !p.village && !p.annonce ? p.v : null)

const DEMANDE_AUX_MAITRES = "La révélation a commencé : demande aux maîtres du jeu."

/** Une action impossible : le message est affiché tel quel au maître du jeu. */
export class ActionImpossible extends Error {}

export function nouvellePartie(): Partie {
  return {
    version: 0,
    ...ETAPES[0]!,
    v: 0,
    fin: null,
    joueurs: [],
    roles: ROLES_DE_DEPART.map((r) => ({ ...r })),
    quetes: QUETES.map((q) => ({ ...q })),
    quetesDuTour: {},
    grille: [],
    grilleCachee: false,
    timer: null,
    carton: null,
    annonce: null,
    village: false,
    musique: true,
    maire: null,
    lisa: null,
    duel: null,
    amoureux: null,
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
  timer.finA === null ? timer.resteMs : Math.max(0, timer.finA - maintenant)

function melanger<T>(liste: readonly T[], hasard: () => number): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j]!, copie[i]!]
  }
  return copie
}

export const queteDuTour = (p: Partie): Quete | undefined => p.quetes.find((q) => q.id === p.quetesDuTour[p.tour])

const REGLE_DE_L_APPEL: Plan = {
  type: "regle",
  lumiere: "rouge",
  titre: "Votre carte",
  lignes: ["Votre prénom s'affiche : levez-vous.", "Regardez votre carte sur votre téléphone.", "Puis dites : « Je suis villageois »."],
}

/** Ce que l'écran montre pendant l'étape en cours, dans l'ordre. */
export function plansDe(p: Partie): Plan[] {
  if (p.phase === "quete") {
    const quete = queteDuTour(p)
    const gagnee = p.resultats?.[p.tour]
    return [...plansDeQuete(p.tour, quete ?? { nom: "Quête", regles: [] }), ...(gagnee === undefined ? [] : [{ type: "resultat", gagnee } satisfies Plan])]
  }
  // Une fois quelqu'un sorti, l'écran ne redemande pas de voter.
  if (p.phase === "vote" && p.joueurs.some((j) => !j.vivant && j.mort?.endsWith(`vote du jour ${p.tour}`))) return [{ type: "village", titre: "Le village a voté" }]
  if (p.phase === "assemblee") {
    const [ouverture, debat] = plans(p, null) as [Plan, Plan]
    const muets = sansVote(p).filter((m) => p.joueurs.some((j) => j.id === m.joueur && j.vivant))
    if (!p.lisa && muets.length === 0) return [ouverture, debat]
    const rangs = muets.map((m) => p.joueurs.findIndex((j) => j.id === m.joueur))
    const motif = muets[0]?.raison === "bloqué par Lisa" ? "Lisa a parlé" : "À Marbella"
    return [ouverture, { type: "veto", noms: rangs.map((rang) => p.joueurs[rang]!.nom), rangs, motif }, debat]
  }
  if (p.phase === "morts") {
    const rang = p.retour?.tour === p.tour ? p.joueurs.findIndex((j) => j.id === p.retour!.joueur) : -1
    return [...plans(p, null), ...(rang < 0 ? [] : [{ type: "portrait", nom: p.joueurs[rang]!.nom, rang, retour: true } satisfies Plan])]
  }
  if (p.phase === "election") {
    // Le Maire est public. Lisa ne va jamais à l'écran.
    const rang = p.joueurs.findIndex((j) => j.id === p.maire)
    return [...plans(p, null), ...(rang < 0 ? [] : [{ type: "portrait", nom: p.joueurs[rang]!.nom, rang, haut: "Maire" } satisfies Plan])]
  }
  // Les cartes sont sur les téléphones (/players) : la salle se remplit, puis chacun est appelé.
  if (p.phase === "cartes") return [{ type: "salle", titre: "Choisissez votre prénom" }]
  if (p.phase === "presentation") return [REGLE_DE_L_APPEL, ...portraits(p.joueurs.map((j) => j.nom))]
  if (p.phase === "nuit") {
    // Un plan par appel : l'image ne change que pour les loups, l'écran ne dit pas qui est réveillé.
    const [regle, endormi, conseil] = plans(p, null) as [Plan, Plan, Plan]
    return [regle, endormi, ...appelsDeNuit(p).map((a) => (a.id === "loup" ? conseil : endormi))]
  }
  return plans(p, null)
}

/** Les plans de la nuit avant le premier appel. */
const AVANT_LES_APPELS = 2

export const appelEnCours = (p: Partie): Appel | undefined =>
  p.phase === "nuit" ? appelsDeNuit(p)[p.v - AVANT_LES_APPELS] : undefined

/** Une mort ou un rôle changé en pleine nuit raccourcit la liste : on reste sur le même appel. */
function garderAppel(avant: Partie, apres: Partie): Partie {
  const appel = appelEnCours(avant)
  if (!appel || apres.phase !== "nuit" || apres.tour !== avant.tour || apres.v !== avant.v) return apres
  const rang = appelsDeNuit(apres).findIndex((a) => a.id === appel.id)
  // L'appelé vient de sortir : on revient juste avant, le bouton propose alors le suivant.
  return { ...apres, v: rang >= 0 ? rang + AVANT_LES_APPELS : Math.min(avant.v, plansDe(apres).length) - 1 }
}

export const rangEtape = (p: Partie) => ETAPES.findIndex((e) => e.phase === p.phase && e.tour === p.tour)

const fermerTout = (p: Partie): Partie => ({ ...p, annonce: null, carton: null, village: false, fin: null, explication: null, chad: false, video: p.video && { ...p.video, joue: false } })

function choisirQuete(p: Partie, quete: Quete, hasard: () => number): Partie {
  return {
    ...p,
    quetesDuTour: { ...p.quetesDuTour, [p.tour]: quete.id },
    grille: melanger(quete.objets ?? [], hasard),
    grilleCachee: false,
    timer: null,
  }
}

/** Entrer dans une étape. Sans quête choisie, on propose la première qui n'a pas été jouée. */
function allerA(p: Partie, rang: number, hasard: () => number): Partie {
  const etape = ETAPES[rang]
  if (!etape) throw new ActionImpossible(rang < 0 ? "C'est la première étape." : "C'est la dernière étape.")
  const suite: Partie = { ...fermerTout(p), ...etape, v: 0, timer: null }
  if (etape.phase !== "quete") return suite
  const jouees = Object.values(p.quetesDuTour)
  const quete = queteDuTour(suite) ?? p.quetes.find((q) => !jouees.includes(q.id)) ?? p.quetes[0]
  return quete ? choisirQuete(suite, quete, hasard) : suite
}

function avancer(p: Partie, pas: 1 | -1, hasard: () => number): Partie {
  if (p.explication != null) {
    const rang = p.explication + pas
    return { ...p, explication: rang >= 0 && rang < EXPLICATIONS.length ? rang : null }
  }
  if (p.fin) return { ...p, fin: null }
  const v = p.v + pas
  if (v >= 0 && v < plansDe(p).length) return { ...fermerTout(p), v }
  const suite = allerA(p, rangEtape(p) + pas, hasard)
  return pas > 0 ? suite : { ...suite, v: plansDe(suite).length - 1 }
}

const QUAND: Partial<Record<Phase, string>> = {
  nuit: "Cette nuit",
  reveil: "Cette nuit",
  morts: "Cette nuit",
  assemblee: "Le village a chassé",
  vote: "Le village a chassé",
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
  const cartes = p.roles.filter((r) => r.origine === "depart").flatMap((r) => Array<string>(r.nombre).fill(r.id))
  if (p.joueurs.length === 0) throw new ActionImpossible("Ajoute d'abord les joueurs.")
  if (cartes.length > p.joueurs.length)
    throw new ActionImpossible(`Il y a ${cartes.length} cartes pour ${p.joueurs.length} joueurs.`)
  while (cartes.length < p.joueurs.length) cartes.push(VILLAGEOIS)
  const tirees = melanger(cartes, hasard)
  return { ...p, retour: null, joueurs: p.joueurs.map(({ tiree: _, vies: __, ...j }, i) => ({ ...j, role: tirees[i]! })) }
}

/** Les rôles de quête qui restent à gagner : une carte par exemplaire, moins celles déjà données. */
export const rolesAGagner = (p: Partie): Role[] =>
  p.roles.filter((r) => r.origine === "quete" && cartesDonnees(p).filter((carte) => carte === r.id).length < r.nombre)

/** Tant que personne n'a de rôle, le site ne sait pas qui est loup ou simple villageois. */
export const sansRoles = (p: Pick<Partie, "joueurs">) => p.joueurs.every((j) => j.role === null)

function gagnerRole(p: Partie, role: string, joueur: string | null, hasard: () => number): Partie {
  if (!rolesAGagner(p).some((r) => r.id === role)) throw new ActionImpossible("Ce rôle n'est plus à gagner.")
  if (sansRoles(p)) throw new ActionImpossible("Les rôles ne sont pas encore distribués : va dans l'onglet Rôles.")
  const possibles = p.joueurs.filter((j) => j.vivant && j.role === VILLAGEOIS)
  const choisi = joueur === null ? possibles[Math.floor(hasard() * possibles.length)] : trouver(p, joueur)
  if (!choisi) throw new ActionImpossible("Il n'y a plus de simple villageois en vie.")
  if (choisi.role === null) throw new ActionImpossible(`${choisi.nom} n'a pas de rôle dans le site : donne-lui sa carte dans l'onglet Rôles.`)
  if (!choisi.vivant) throw new ActionImpossible(`${choisi.nom} est mort.`)
  if (!possibles.includes(choisi)) throw new ActionImpossible(`${choisi.nom} a déjà un rôle : choisis un simple villageois.`)
  const apres = majJoueur(p, choisi.id, { role })
  return p.phase === "quete" ? { ...apres, recompenses: [...(p.recompenses ?? []).filter((t) => t !== p.tour), p.tour] } : apres
}

function revenir(p: Partie, a: Extract<Action, { type: "revenir" }>, hasard: () => number): Partie {
  if (p.phase !== "morts") throw new ActionImpossible("Passe d'abord à la quête des morts.")
  if (p.retour?.tour === p.tour) throw new ActionImpossible("Un joueur est déjà revenu : annule d'abord son retour.")
  const gagnant = trouver(p, a.gagnant)
  const joueur = trouver(p, a.joueur)
  if (gagnant.vivant || joueur.vivant) throw new ActionImpossible("Choisis un joueur mort.")
  if (joueur.id !== gagnant.id && !dejaLoup(gagnant)) throw new ActionImpossible(`${gagnant.nom} n'a jamais été loup : c'est lui ou elle qui revient.`)
  if (dejaLoup(joueur)) throw new ActionImpossible(`${joueur.nom} a déjà été loup et ne peut pas revenir.`)
  const cartes = cartesDesMorts(p)
  const carte = a.carte ?? cartes[Math.floor(hasard() * cartes.length)]
  if (!carte) throw new ActionImpossible("Les morts n'ont pas de carte dans le site : choisis-la à la main.")
  if (carte !== VILLAGEOIS && !p.roles.some((r) => r.id === carte)) throw new ActionImpossible("Ce rôle n'existe plus.")
  return faireRevenir({ ...p, timer: null }, joueur, gagnant.id, carte)
}

function verifierPaire(p: Partie, paire: Paire): Paire {
  if (!Array.isArray(paire) || paire.length !== 2 || paire[0] === paire[1])
    throw new ActionImpossible("Choisis deux joueurs différents.")
  return [trouver(p, paire[0]).id, trouver(p, paire[1]).id]
}

/** Jamais exactement le couple d'amoureux. */
function tirerPaire(p: Partie, hasard: () => number): Paire {
  const vivants = p.joueurs.filter((j) => j.vivant).map((j) => j.id)
  if (vivants.length < 2) throw new ActionImpossible("Il faut au moins deux joueurs en vie.")
  const amants = (a: string, b: string) => Boolean(p.amoureux?.includes(a) && p.amoureux.includes(b))
  const paires = vivants.flatMap((a, i) => vivants.slice(i + 1).map((b): Paire => [a, b])).filter(([a, b]) => !amants(a, b))
  if (paires.length === 0) throw new ActionImpossible("Il ne reste que les deux amoureux.")
  return paires[Math.floor(hasard() * paires.length)]!
}

function causeDeLaMort({ phase, tour }: Partie): string {
  if (phase === "nuit" || phase === "reveil" || phase === "morts") return `nuit ${tour}`
  return phase === "assemblee" || phase === "vote" ? `vote du jour ${tour}` : `jour ${tour}`
}

/** Remplace l'élément de même id, ou l'ajoute à la fin. */
const poser = <T extends { id: string }>(liste: T[], element: T): T[] =>
  liste.some((e) => e.id === element.id) ? liste.map((e) => (e.id === element.id ? element : e)) : [...liste, element]

/** Où en est l'image projetée. Deux téléphones qui touchent « Suivant » en même temps n'avancent qu'une fois. */
export const position = (p: Partie) =>
  [p.tour, p.phase, p.v, p.fin, p.explication ?? "", p.carton?.index, p.annonce?.joueur, p.annonce?.camp, p.village, p.chad].join("|")

export const appliquer = (p: Partie, a: Action, contexte: Contexte): Partie =>
  "de" in a && a.de !== undefined && a.de !== position(p) ? p : garderAppel(p, changer(p, a, contexte))

function changer(p: Partie, a: Action, { maintenant, hasard }: Contexte): Partie {
  switch (a.type) {
    case "suivant":
      return avancer(p, 1, hasard)
    case "precedent":
      return avancer(p, -1, hasard)
    case "etape": {
      const rang = ETAPES.findIndex((e) => e.phase === a.phase && e.tour === a.tour)
      if (rang < 0) throw new ActionImpossible("Étape inconnue.")
      return allerA(p, rang, hasard)
    }
    case "fin":
      return { ...fermerTout(p), fin: a.camp === "loups" || a.camp === "village" || a.camp === "amoureux" ? a.camp : null }
    case "village":
      return { ...fermerTout(p), village: a.visible === true }
    case "video": {
      if (a.lancer !== true) return { ...p, video: p.video && { ...p.video, joue: false } }
      if (p.phase !== "quete") throw new ActionImpossible("La vidéo se lance pendant la quête.")
      return { ...fermerTout(p), v: plansDe(p).findIndex((plan) => plan.type === "scene"), video: { n: Math.max(maintenant, (p.video?.n ?? 0) + 1), tour: p.tour, joue: true }, videoSouci: null }
    }
    case "video-prete":
      return { ...p, videoPrete: a.prete === true, videoSouci: a.souci === "son" || a.souci === "fichier" ? a.souci : null }
    case "chad": {
      if (a.visible !== true) return { ...p, chad: false }
      const gagnant = p.duel?.gagnant
      if (!gagnant || !estImmortel(p, gagnant.joueur)) throw new ActionImpossible("Il n'y a pas de Chad en ce moment.")
      return { ...fermerTout(p), chad: true, chadVu: gagnant.tour }
    }
    case "explication": {
      const rang = a.rang === null ? null : entier(a.rang, 0, EXPLICATIONS.length - 1)
      if (p.phase !== "regles") return { ...p, explication: rang }
      return rang === null ? allerA(p, rangEtape(p) + 1, hasard) : { ...fermerTout(p), v: rang }
    }
    case "carton": {
      const mots = Array.isArray(a.mots) ? a.mots.map((m) => texte(m, 40)).filter(Boolean).slice(0, 12) : []
      if (mots.length === 0) throw new ActionImpossible("Écris d'abord l'annonce.")
      return { ...fermerTout(p), carton: { mots, index: 0 } }
    }
    case "carton-avancer": {
      if (!p.carton) return p
      const index = p.carton.index + 1
      return { ...p, carton: index < p.carton.mots.length ? { ...p.carton, index } : null }
    }
    case "annoncer": {
      const { id, vivant } = trouver(p, a.joueur)
      if (!vivant) throw new ActionImpossible("Ce joueur est déjà un fantôme.")
      const apres = { ...majJoueur(fermerTout(p), id, { vivant: false, mort: causeDeLaMort(p), rang: prochainRang(p) }), duel: duelApresMort(p, id) }
      const chagrin = mortDeChagrin(apres, id)
      return {
        ...(chagrin ? majJoueur(apres, chagrin, { vivant: false, mort: `chagrin, ${causeDeLaMort(p)}`, rang: prochainRang(apres) }) : apres),
        annonce: { joueur: id, quand: QUAND[p.phase] ?? "Le village a perdu", camp: null, ...(chagrin && { chagrin }) },
      }
    }
    case "reveler":
      return p.annonce ? { ...p, annonce: { ...p.annonce, camp: a.camp === "loups" ? "loups" : "village" } } : p
    case "annonce-fermer":
      return {
        ...p,
        annonce: p.annonce?.chagrin ? { joueur: p.annonce.chagrin, quand: "Mort de chagrin", camp: null, avec: p.annonce.joueur } : null,
      }
    case "vivant": {
      const vivant = a.vivant === true
      // Ranimer un des deux amoureux pendant leur annonce corrige une erreur : l'autre revient avec lui.
      const annonces = [p.annonce?.joueur, p.annonce?.chagrin, p.annonce?.avec]
      const erreur = vivant && annonces.includes(a.joueur)
      trouver(p, a.joueur)
      const apres = {
        ...p,
        joueurs: p.joueurs.map((j) => (j.id === a.joueur || (erreur && annonces.includes(j.id)) ? { ...j, vivant, mort: undefined, rang: vivant ? undefined : prochainRang(p) } : j)),
        annonce: erreur ? null : p.annonce,
      }
      // Ranimer l'ennemi éliminé annule la victoire de l'autre : c'est ainsi qu'on corrige une erreur.
      const annule = vivant && p.duel?.gagnant && p.duel.gagnant.joueur !== a.joueur && p.duel.ennemis.includes(a.joueur)
      return annule ? { ...apres, duel: { ...p.duel!, gagnant: null } } : apres
    }
    case "joueurs": {
      const noms = Array.isArray(a.noms) ? a.noms.map((n) => texte(n, 24)).filter(Boolean).slice(0, 30) : []
      if (new Set(noms).size < noms.length)
        throw new ActionImpossible("Deux joueurs ont le même prénom. Ajoute une initiale.")
      let numero = Math.max(0, ...p.joueurs.map((j) => Number(j.id.slice(1))))
      const joueurs = noms.map(
        (nom) => p.joueurs.find((j) => j.nom === nom) ?? { id: `j${++numero}`, nom, vivant: true, role: null },
      )
      const reste = (id: string | null | undefined) => joueurs.some((j) => j.id === id)
      return {
        ...p,
        joueurs,
        annonce: [p.annonce?.joueur, p.annonce?.chagrin ?? p.annonce?.joueur, p.annonce?.avec ?? p.annonce?.joueur].every(reste) ? p.annonce : null,
        retour: p.retour && reste(p.retour.joueur) ? p.retour : null,
        maire: reste(p.maire) ? p.maire : null,
        lisa: reste(p.lisa?.joueur) ? p.lisa : null,
        duel: p.duel?.ennemis.every(reste) ? p.duel : null,
        amoureux: p.amoureux?.every(reste) ? p.amoureux : null,
        ...(p.sieges && { sieges: Object.fromEntries(Object.entries(p.sieges).filter(([id]) => reste(id))) }),
      }
    }
    case "distribuer":
      return distribuer(p, hasard)
    case "role-joueur":
      if (a.role !== null && a.role !== VILLAGEOIS && !p.roles.some((r) => r.id === a.role))
        throw new ActionImpossible("Ce rôle n'existe plus.")
      return majJoueur(p, a.joueur, { role: a.role })
    case "gagner-role":
      return gagnerRole(p, a.role, a.joueur, hasard)
    case "revenir":
      return revenir(p, a, hasard)
    case "revenir-annuler": {
      const apres = annulerRetour(p)
      return p.phase === "morts" ? { ...apres, v: 0 } : apres
    }
    case "maire":
      return { ...p, maire: a.joueur === null ? null : trouver(p, a.joueur).id }
    case "lisa":
      return { ...p, lisa: a.joueur === null ? null : { joueur: trouver(p, a.joueur).id, bloques: [] } }
    case "lisa-bloquer": {
      if (!p.lisa) throw new ActionImpossible("Choisis d'abord qui est Lisa.")
      const bloques = p.lisa.bloques.filter((b) => b.tour !== p.tour)
      if (a.joueur !== null) {
        if (bloques.length >= BLOCAGES_DE_LISA) throw new ActionImpossible("Lisa n'a plus de pouvoir.")
        bloques.push({ joueur: trouver(p, a.joueur).id, tour: p.tour })
      }
      return { ...p, lisa: { ...p.lisa, bloques } }
    }
    case "ennemis": {
      if (a.paire === null) return { ...p, duel: null }
      const ennemis = a.paire === "hasard" ? tirerPaire(p, hasard) : verifierPaire(p, a.paire)
      return { ...p, duel: { ennemis, debut: prochaineAssemblee(p), gagnant: null } }
    }
    case "amoureux": {
      const amoureux = a.paire === null ? null : verifierPaire(p, a.paire)
      return { ...p, amoureux, ...(cupidonRejoue(p) && { retour: { ...p.retour!, couple: amoureux !== null } }) }
    }
    case "role-enregistrer": {
      const id = texte(a.role?.id, 60)
      const nom = texte(a.role?.nom, 40)
      if (!id || id === VILLAGEOIS || !nom) throw new ActionImpossible("Donne un nom au rôle.")
      const role: Role = {
        id,
        nom,
        nombre: entier(a.role.nombre, 0, 30),
        texte: texte(a.role.texte, 300),
        nuit: a.role.nuit === "chaque" || a.role.nuit === "premiere" ? a.role.nuit : "jamais",
        origine: a.role.origine === "quete" ? "quete" : "depart",
      }
      return { ...p, roles: poser(p.roles, role) }
    }
    case "role-supprimer":
      return {
        ...p,
        roles: p.roles.filter((r) => r.id !== a.id),
        joueurs: p.joueurs.map((j) => (j.role === a.id ? { ...j, role: null } : j)),
      }
    case "quete-resultat": {
      if (p.phase !== "quete") throw new ActionImpossible("Passe d'abord à la quête.")
      const apres: Partie = { ...fermerTout(p), timer: null, resultats: { ...p.resultats, [p.tour]: a.gagnee === true } }
      return { ...apres, v: plansDe(apres).length - 1 }
    }
    case "quete-enregistrer": {
      const id = texte(a.quete?.id, 60)
      const nom = texte(a.quete?.nom, 60)
      if (!id || !nom) throw new ActionImpossible("Donne un nom à la quête.")
      const regles = Array.isArray(a.quete.regles) ? a.quete.regles.map((l) => texte(l, 160)).filter(Boolean).slice(0, 3) : []
      const gain = texte(a.quete.gain, 120)
      const { objets, note, privee } = p.quetes.find((q) => q.id === id) ?? {}
      return { ...p, quetes: poser(p.quetes, { id, nom, regles, ...(gain && { gain }), ...(objets && { objets }), ...(note && { note }), ...(privee && { privee }) }) }
    }
    case "quete-noter": {
      if (a.id === QUETE_DES_MORTS) return { ...p, noteMorts: texte(a.texte, 3000) }
      if (!p.quetes.some((q) => q.id === a.id)) throw new ActionImpossible("Cette quête n'existe plus.")
      const privee = texte(a.texte, 3000)
      return { ...p, quetes: p.quetes.map((q) => (q.id === a.id ? { ...q, privee: privee || undefined } : q)) }
    }
    case "quete-supprimer":
      return { ...p, quetes: p.quetes.filter((q) => q.id !== a.id) }
    case "quete-choisir": {
      const quete = p.quetes.find((q) => q.id === a.id)
      if (!quete) throw new ActionImpossible("Cette quête n'existe plus.")
      if (p.phase !== "quete") throw new ActionImpossible("Passe d'abord à la quête.")
      // Une autre quête : son résultat reste à dire.
      const resultats = { ...p.resultats }
      delete resultats[p.tour]
      return { ...choisirQuete(fermerTout(p), quete, hasard), resultats, v: Math.min(p.v, 1) }
    }
    case "grille":
      return { ...p, grilleCachee: a.cachee === true }
    case "timer-lancer": {
      const resteMs = entier(a.secondes, 0, 3600) * 1000
      if (resteMs === 0) throw new ActionImpossible("Choisis une durée.")
      if (p.phase !== "quete" && p.phase !== "morts") throw new ActionImpossible("Le chrono ne sert que pendant une quête.")
      // Le carton « Jour 1 » n'a pas de chrono : on passe à l'image de la quête.
      return { ...fermerTout(p), v: p.phase === "morts" ? 0 : Math.max(p.v, 1), timer: { finA: maintenant + resteMs, resteMs } }
    }
    case "timer-reprendre":
      return p.timer?.finA === null ? { ...p, timer: { ...p.timer, finA: maintenant + p.timer.resteMs } } : p
    case "timer-pause":
      return p.timer ? { ...p, timer: { finA: null, resteMs: resteDuTimer(p.timer, maintenant) } } : p
    case "timer-ajouter": {
      if (!p.timer) return p
      const resteMs = resteDuTimer(p.timer, maintenant) + entier(a.secondes, 0, 600) * 1000
      return { ...p, timer: { resteMs, finA: p.timer.finA === null ? null : maintenant + resteMs } }
    }
    case "timer-retirer":
      return { ...p, timer: null }
    case "musique":
      return { ...p, musique: a.active === true }
    case "nouvelle-partie":
      return {
        ...nouvellePartie(),
        version: p.version,
        musique: p.musique,
        roles: p.roles,
        joueurs: p.joueurs.map((j) => ({ id: j.id, nom: j.nom, vivant: true, role: null })),
        quetes: p.quetes,
        noteMorts: p.noteMorts,
      }
    case "siege-prendre": {
      const jeton = texte(a.jeton, 64)
      if (jeton.length < 8) throw new ActionImpossible("Recharge la page et réessaie.")
      const { id } = trouver(p, a.joueur)
      const siege = p.sieges?.[id]
      if (siege?.jeton === jeton) return p
      if (siege?.jeton) throw new ActionImpossible("Ce prénom est déjà pris.")
      const mien = siegeDe(p, jeton)
      // Une fois la révélation lancée, changer de prénom ferait voir la carte d'un autre.
      if (revelationCommencee(p) && (mien || !siege)) throw new ActionImpossible(DEMANDE_AUX_MAITRES)
      const sieges = { ...p.sieges, [id]: { jeton, pret: false } }
      if (mien) delete sieges[mien]
      return { ...p, sieges }
    }
    case "siege-pret": {
      const mien = siegeDe(p, texte(a.jeton, 64))
      if (!mien) throw new ActionImpossible("Choisis d'abord ton prénom.")
      return { ...p, sieges: { ...p.sieges, [mien]: { ...p.sieges![mien]!, pret: a.pret === true } } }
    }
    case "siege-lacher": {
      const mien = siegeDe(p, texte(a.jeton, 64))
      if (!mien) return p
      if (revelationCommencee(p)) throw new ActionImpossible(DEMANDE_AUX_MAITRES)
      const { [mien]: _, ...sieges } = p.sieges!
      return { ...p, sieges }
    }
    case "siege-liberer": {
      const { id } = trouver(p, a.joueur)
      return { ...p, sieges: { ...p.sieges, [id]: { jeton: "", pret: false } } }
    }
    default:
      throw new ActionImpossible("Action inconnue.")
  }
}
