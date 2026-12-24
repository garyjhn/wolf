import { FIN, type Plan } from "../soiree/deroule"
import { EXPLICATIONS } from "../soiree/explications"
import { morceau } from "../soiree/musique"
import { VILLAGEOIS } from "./contenu"
import { plansDe, type Camp, type Partie, type Timer } from "./partie"
import { aEteAppele, estAppele, revelationCommencee, siegeDe } from "./sieges"
import { TOURS_IMMORTEL } from "./statuts"

/** Ce que l'écran projeté reçoit. Aucun rôle, et rien de ce qui n'est pas encore annoncé. */
export interface VueEcran {
  version: number
  plan: Plan
  joueurs: { id: string; nom: string; vivant: boolean; pris: boolean; pret: boolean }[]
  /** `couple` : la place des deux amoureux, celui qui meurt de chagrin en second. */
  /** `carte` : le rôle du mort, seulement une fois que les maîtres du jeu l'ont révélé. */
  annonce: { nom: string; quand: string; camp: Camp | null; carte?: { id: string; nom: string }; couple?: { noms: string[]; rangs: number[] } } | null
  grille: string[]
  grilleCachee: boolean
  /** Le numéro du lancement à jouer, ou null. La vidéo elle-même reste dans le navigateur du projecteur. */
  video: number | null
  videoPrete: boolean
  videoSouci: "son" | "fichier" | null
  timer: Timer | null
  /** Moment musical (voir lib/soiree/musique.ts), ou "" pour le silence. */
  morceau: string
}

export function planEnCours(p: Partie): Plan {
  if (p.explication != null) return EXPLICATIONS[Math.min(p.explication, EXPLICATIONS.length - 1)]!.plan
  if (p.fin) return FIN[p.fin]
  const chad = p.chad ? p.joueurs.findIndex((j) => j.id === p.duel?.gagnant?.joueur) : -1
  if (chad >= 0) return { type: "chad", nom: p.joueurs[chad]!.nom, rang: chad, tours: TOURS_IMMORTEL }
  if (p.carton) return { type: "carton", texte: p.carton.mots[p.carton.index] ?? "" }
  if (p.village) return { type: "village", titre: "Le village" }
  const liste = plansDe(p)
  return liste[Math.min(p.v, liste.length - 1)]!
}

/** Sans rôle noté dans le site, on s'en tient au camp annoncé. */
function carteRevelee(p: Partie, role: string | null, camp: Camp): { id: string; nom: string } {
  const carte = carteDe(p, role)
  if (carte) return { id: carte.id, nom: carte.nom }
  return camp === "loups" ? { id: "loup", nom: "Loup-garou" } : { id: "village", nom: "Du village" }
}

export function vueEcran(p: Partie): VueEcran {
  const plan = planEnCours(p)
  const explique = p.explication != null
  const mort = !explique && p.annonce && p.joueurs.find((j) => j.id === p.annonce!.joueur)
  const rangs = mort && p.annonce?.avec ? [p.annonce.avec, p.annonce.joueur].map((id) => p.joueurs.findIndex((j) => j.id === id)) : null
  return {
    version: p.version,
    plan,
    joueurs: p.joueurs.map(({ id, nom, vivant }) => ({
      id,
      nom,
      // Le second amoureux reste vivant à l'écran tant que son chagrin n'est pas annoncé.
      vivant: vivant || id === p.annonce?.chagrin,
      pris: Boolean(p.sieges?.[id]?.jeton),
      pret: Boolean(p.sieges?.[id]?.pret),
    })),
    annonce: mort
      ? {
          nom: mort.nom,
          quand: p.annonce!.quand,
          camp: p.annonce!.camp,
          ...(p.annonce!.camp && { carte: carteRevelee(p, mort.role, p.annonce!.camp) }),
          ...(rangs && { couple: { noms: rangs.map((r) => p.joueurs[r]!.nom), rangs } }),
        }
      : null,
    // Cachés à l'écran, les objets ne partent pas non plus sur le réseau.
    grille: plan.type === "grille" ? p.grille.map((objet) => (p.grilleCachee ? "" : objet)) : [],
    grilleCachee: p.grilleCachee,
    video: p.video?.joue ? p.video.n : null,
    videoPrete: Boolean(p.videoPrete),
    videoSouci: p.videoSouci ?? null,
    timer: !explique && (p.phase === "quete" || p.phase === "morts") ? p.timer : null,
    morceau: p.musique ? morceau(explique ? "regles" : p.phase, plan, Boolean(mort), !explique && Boolean(p.fin)) : "",
  }
}

export interface Carte {
  id: string
  nom: string
  texte: string
}

/** Ce qu'un téléphone reçoit : sa propre carte seulement, et pas avant son appel. */
export interface VueTelephone {
  version: number
  /** `libre` : ce téléphone peut toucher ce prénom. */
  joueurs: { id: string; nom: string; libre: boolean }[]
  moi: {
    nom: string
    /** Sa place dans la liste, donc son ombre. */
    place: number
    pret: boolean
    tour: "attente" | "maintenant" | "passe"
    /** Absente avant l'appel, ou tant que les rôles ne sont pas distribués. */
    carte: Carte | null
  } | null
  commencee: boolean
}

function carteDe(p: Partie, role: string | null): Carte | null {
  if (role === VILLAGEOIS) return { id: VILLAGEOIS, nom: "Villageois", texte: "Pas de pouvoir. Observe, débats, vote." }
  const connu = p.roles.find((r) => r.id === role)
  return connu ? { id: connu.id, nom: connu.nom, texte: connu.texte } : null
}

export function vueTelephone(p: Partie, jeton: string): VueTelephone {
  const mien = siegeDe(p, jeton)
  const place = p.joueurs.findIndex((j) => j.id === mien)
  const joueur = p.joueurs[place]
  const commencee = revelationCommencee(p)
  const appele = joueur !== undefined && aEteAppele(p, place)
  return {
    version: p.version,
    commencee,
    joueurs: p.joueurs.map(({ id, nom }) => {
      const siege = p.sieges?.[id]
      return { id, nom, libre: siege ? !siege.jeton : !commencee }
    }),
    moi: joueur
      ? {
          nom: joueur.nom,
          place,
          pret: p.sieges![joueur.id]!.pret,
          tour: estAppele(p, place) ? "maintenant" : appele ? "passe" : "attente",
          carte: appele ? carteDe(p, joueur.role) : null,
        }
      : null,
  }
}
