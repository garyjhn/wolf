export type Camp = "loups" | "village";

export type Visuel = "loup" | "villageois" | "oeil" | "fiole" | "arc" | "mystere";

export interface Role {
  id: string;
  nom: string;
  camp: Camp;
  pouvoir: string;
  visuel: Visuel;
}

export const PHASES = [
  "salle",
  "cartes",
  "presentation",
  "quete",
  "assemblee",
  "vote",
  "resultat",
  "nuit",
  "reveil",
  "libre",
  "fin",
] as const;

export type Phase = (typeof PHASES)[number];

export interface Joueur {
  id: string;
  nom: string;
  /** Secret du téléphone. `null` = place libérée par le présentateur. */
  jeton: string | null;
  vivant: boolean;
  role: Role | null;
}

export interface Annonce {
  source: "nuit" | "vote" | "presentateur";
  /** `null` = personne ne sort. */
  joueurId: string | null;
}

export interface Composition {
  /** `null` = nombre conseillé selon le nombre de joueurs. */
  loups: number | null;
  speciaux: Role[];
  /** Chaque loup lit les prénoms de sa meute sur sa carte. */
  meuteVisible: boolean;
}

/** L'état complet d'une partie. Ne sort jamais tel quel du serveur : voir `vues.ts`. */
export interface Partie {
  code: string;
  jetonHote: string;
  phase: Phase;
  tour: number;
  joueurs: Joueur[];
  composition: Composition;
  /** id du votant -> id de la personne visée */
  votes: Record<string, string>;
  annonce: Annonce | null;
  /** `grille` : les objets dans l'ordre tiré au sort pour cette partie. */
  quete: { id: string; grilleCachee: boolean; grille: string[] | null } | null;
  vainqueur: Camp | null;
}
