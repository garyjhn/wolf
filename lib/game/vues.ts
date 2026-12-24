/**
 * La seule porte de sortie de l'état d'une partie.
 * Chaque vue est construite champ par champ : un champ ajouté à `Partie` reste secret par défaut.
 */
import { joueurParJeton, nbLoups, phaseSuivante, vainqueurProbable } from "./regles";
import type { Annonce, Camp, Joueur, Partie, Phase, Role, Timer } from "./types";

export interface JoueurPublic {
  id: string;
  nom: string;
  vivant: boolean;
  /** Connu seulement une fois la personne sortie (le camp est annoncé) ou la partie finie. */
  camp: Camp | null;
  /** Connu seulement à la fin. */
  role: Role | null;
}

export interface VueBase {
  code: string;
  phase: Phase;
  tour: number;
  joueurs: JoueurPublic[];
  composition: { loups: number; speciaux: Role[]; meuteVisible: boolean };
  /** `ont` : qui a voté, jamais pour qui. */
  votes: { exprimes: number; attendus: number; ont: string[] };
  timer: Timer | null;
  regles: boolean;
  son: boolean;
  annonce: Annonce | null;
  quete: Partie["quete"];
  vainqueur: Camp | null;
}

export interface VuePublique extends VueBase {
  type: "public";
}

export interface VueJoueur extends VueBase {
  type: "joueur";
  moi: {
    id: string;
    nom: string;
    vivant: boolean;
    role: Role | null;
    monVote: string | null;
    /** Les autres loups, pendant la nuit seulement. Vide pour le village. */
    meute: string[];
  };
}

export interface VueAdmin extends VueBase {
  type: "admin";
  roles: Record<string, Role | null>;
  /** ids des places libérées, en attente d'un téléphone. */
  placesLibres: string[];
  bulletins: Record<string, string>;
  loupsChoisis: number | null;
  suivante: Phase;
  vainqueurProbable: Camp | null;
  quetesJouees: string[];
}

export type Vue = VuePublique | VueJoueur | VueAdmin;

function joueurPublic(p: Partie, j: Joueur): JoueurPublic {
  const fini = p.phase === "fin";
  return {
    id: j.id,
    nom: j.nom,
    vivant: j.vivant,
    camp: fini || !j.vivant ? (j.role?.camp ?? null) : null,
    role: fini ? j.role : null,
  };
}

function base(p: Partie): VueBase {
  return {
    code: p.code,
    phase: p.phase,
    tour: p.tour,
    joueurs: p.joueurs.map((j) => joueurPublic(p, j)),
    composition: { loups: nbLoups(p), speciaux: p.composition.speciaux, meuteVisible: p.composition.meuteVisible },
    votes: {
      exprimes: Object.keys(p.votes).length,
      attendus: p.joueurs.filter((j) => j.vivant).length,
      ont: Object.keys(p.votes),
    },
    timer: p.timer,
    regles: p.regles,
    son: p.son,
    annonce: p.annonce,
    // Une grille cachée ne quitte pas le serveur.
    quete: p.quete && { ...p.quete, grille: p.quete.grilleCachee ? null : p.quete.grille },
    vainqueur: p.vainqueur,
  };
}

export function vuePour(p: Partie, jeton: string | null): Vue {
  if (jeton && jeton === p.jetonAdmin) {
    return {
      ...base(p),
      type: "admin",
      // Le présentateur garde la grille sous les yeux pour corriger.
      quete: p.quete,
      roles: Object.fromEntries(p.joueurs.map((j) => [j.id, j.role])),
      placesLibres: p.joueurs.filter((j) => !j.jeton).map((j) => j.id),
      bulletins: p.votes,
      loupsChoisis: p.composition.loups,
      suivante: phaseSuivante(p),
      vainqueurProbable: vainqueurProbable(p),
      quetesJouees: p.quetesJouees,
    };
  }
  const moi = joueurParJeton(p, jeton);
  if (moi) {
    return {
      ...base(p),
      type: "joueur",
      moi: {
        id: moi.id,
        nom: moi.nom,
        vivant: moi.vivant,
        role: moi.role,
        monVote: p.votes[moi.id] ?? null,
        meute:
          p.phase === "nuit" && p.composition.meuteVisible && moi.role?.camp === "loups"
            ? p.joueurs.filter((j) => j.id !== moi.id && j.role?.camp === "loups").map((j) => j.nom)
            : [],
      },
    };
  }
  return { ...base(p), type: "public" };
}
