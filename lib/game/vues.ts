/**
 * La seule porte de sortie de l'état d'une partie.
 * Chaque vue est construite champ par champ : un champ ajouté à `Partie` reste secret par défaut.
 */
import { joueurParJeton, nbLoups, phaseSuivante, vainqueurProbable } from "./regles";
import type { Annonce, Camp, Joueur, Partie, Phase, Role } from "./types";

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
  votes: { exprimes: number; attendus: number };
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

export interface VueHote extends VueBase {
  type: "hote";
  roles: Record<string, Role | null>;
  /** ids des places libérées, en attente d'un téléphone. */
  placesLibres: string[];
  bulletins: Record<string, string>;
  loupsChoisis: number | null;
  suivante: Phase;
  vainqueurProbable: Camp | null;
}

export type Vue = VuePublique | VueJoueur | VueHote;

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
    },
    annonce: p.annonce,
    // Une grille cachée ne quitte pas le serveur.
    quete: p.quete && { ...p.quete, grille: p.quete.grilleCachee ? null : p.quete.grille },
    vainqueur: p.vainqueur,
  };
}

export function vuePour(p: Partie, jeton: string | null): Vue {
  if (jeton && jeton === p.jetonHote) {
    return {
      ...base(p),
      type: "hote",
      // Le présentateur garde la grille sous les yeux pour corriger.
      quete: p.quete,
      roles: Object.fromEntries(p.joueurs.map((j) => [j.id, j.role])),
      placesLibres: p.joueurs.filter((j) => !j.jeton).map((j) => j.id),
      bulletins: p.votes,
      loupsChoisis: p.composition.loups,
      suivante: phaseSuivante(p),
      vainqueurProbable: vainqueurProbable(p),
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
