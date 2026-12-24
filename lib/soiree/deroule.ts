/**
 * Le déroulé de la soirée (voir DEROULE.md). Chaque étape est une suite de plans projetés :
 * la flèche passe au plan suivant, puis à l'étape suivante. Trois lignes de règle au plus,
 * le présentateur explique à l'oral.
 */
import { QUETES, type Quete } from "../game/quetes";
import { EXPLICATIONS } from "./explications";

export type Phase = "accueil" | "regles" | "cartes" | "presentation" | "quete" | "election" | "nuit" | "reveil" | "morts" | "assemblee" | "vote";

export interface Etape {
  phase: Phase;
  /** 0 avant le premier tour. */
  tour: number;
}

export const TOURS_MAX = 6;
/** La quête des morts se joue une seule fois, au réveil de cette nuit-là. */
export const TOUR_DES_MORTS = 3;

/** Tour 1 : quête, élection du Maire puis nuit, sans assemblée. Ensuite : quête, assemblée, vote, nuit. */
export const ETAPES: Etape[] = [
  ...(["accueil", "regles", "cartes", "presentation"] as const).map((phase) => ({ phase, tour: 0 })),
  ...Array.from({ length: TOURS_MAX }, (_, i) => i + 1).flatMap((tour) =>
    (["quete", "election", "assemblee", "vote", "nuit", "reveil", "morts"] as const)
      .filter((phase) => {
        if (phase === "morts") return tour === TOUR_DES_MORTS;
        if (phase === "election") return tour === 1;
        return tour > 1 || (phase !== "assemblee" && phase !== "vote");
      })
      .map((phase) => ({ phase, tour })),
  ),
];

export const NOM_PHASE: Record<Phase, string> = {
  accueil: "Arrivée",
  regles: "Les règles",
  cartes: "Les cartes",
  presentation: "Je suis villageois",
  quete: "Quête",
  election: "Élection du Maire",
  nuit: "Nuit des loups",
  reveil: "Réveil",
  morts: "Quête des morts",
  assemblee: "Assemblée",
  vote: "Vote",
};

/** Les images de design/scenes/. */
export type Scene = "ouverture" | "libre" | "quete" | "chrono" | "assemblee" | "nuit" | "conseil" | "victime" | `quete-${QueteDessinee}` | "quete-morts" | "election" | `regles-${"journee" | "quete" | "morts"}` | `role-${"villageois" | "voyante" | "sorciere" | "cupidon" | "petite-fille" | "maire" | "ennemis"}`;

/** Les quêtes qui ont leurs propres images (design/scenes/quetes.py), et la place du titre sur l'annonce. */
export const QUETES_DESSINEES = {
  amours: { y: "24%", x: "-22%" },
  tailles: { y: "22%", x: "19%" },
  mime: { y: "20%", x: "0%" },
  "quiz-video": { y: "24%", x: "-22%" },
  enigme: { y: "24%", x: "-22%" },
  tableaux: { y: "24%", x: "-22%" },
  "mot-mystere": { y: "24%", x: "-22%" },
  paniers: { y: "20%", x: "-22%" },
} as const;
export type QueteDessinee = keyof typeof QUETES_DESSINEES;
const dessinee = (id?: string): id is QueteDessinee => id !== undefined && Object.hasOwn(QUETES_DESSINEES, id);
export type Lumiere = "rouge" | "olive" | "bleu";

export type Plan =
  /** Carton noir, silence. */
  | { type: "carton"; texte: string }
  /** Une scène et deux lignes par-dessus ; `x` et `y` évitent les visages (table PH de design/planche.html). */
  | { type: "scene"; scene: Scene; haut: string; bas: string; y: string; x?: string; fin?: "village" | "loups" | "amoureux" }
  | { type: "regle"; lumiere: Lumiere; titre: string; lignes: string[] }
  | { type: "grille"; titre: string }
  /** Les ombres des joueurs, avec leurs prénoms. */
  | { type: "village"; titre: string }
  /** Le QR code de /players, et les joueurs qui ouvrent les yeux quand ils sont prêts. */
  | { type: "salle"; titre: string }
  /** Qui ne vote pas, avant le débat. Jamais le nom de qui l'a décidé par un rôle secret. */
  | { type: "veto"; noms: string[]; rangs: number[]; motif: string }
  /** Le pire ennemi qui a fait éliminer l'autre : intouchable. */
  | { type: "chad"; nom: string; rang: number; tours: number }
  /** La quête du jour, gagnée ou perdue. À ne pas confondre avec la fin de partie. */
  | { type: "resultat"; gagnee: boolean }
  /** Un seul joueur, quand il se présente ou revient d'entre les morts. `rang` : sa place, donc son ombre. */
  | { type: "portrait"; nom: string; rang: number; retour?: boolean; haut?: string };

const scene = (nom: Scene, haut: string, bas: string, y: string, x?: string): Plan => ({ type: "scene", scene: nom, haut, bas, y, x });
const regle = (lumiere: Lumiere, titre: string, lignes: string[]): Plan => ({ type: "regle", lumiere, titre, lignes });

/** Les joueurs un par un, dans l'ordre où ils sont enregistrés. Un prénom vide est sauté. */
export const portraits = (noms: string[]): Plan[] => noms.map((nom, rang): Plan => ({ type: "portrait", nom, rang })).filter((_, n) => noms[n]);

/**
 * Un support, rien à lire : l'annonce porte le chrono.
 * Les règles écrites restent dans /mj, ce sont les maîtres du jeu qui expliquent.
 */
export function plansDeQuete(tour: number, q: Omit<Quete, "id"> & { id?: string }): Plan[] {
  const id = dessinee(q.id) ? q.id : null;
  const suite: Plan[] = [
    { type: "carton", texte: `Jour ${tour}` },
    id
      ? scene(`quete-${id}`, "Quête du jour", q.nom, QUETES_DESSINEES[id].y, QUETES_DESSINEES[id].x)
      : scene("quete", "Quête du jour", q.nom, "24%", "-22%"),
  ];
  if (q.objets) suite.push({ type: "grille", titre: q.nom });
  return suite;
}

export const FIN = {
  village: { type: "scene", scene: "libre", haut: "Le village", bas: "a gagné", y: "74%", fin: "village" },
  loups: { type: "scene", scene: "conseil", haut: "Les loups", bas: "ont gagné", y: "60%", fin: "loups" },
  amoureux: { type: "scene", scene: "libre", haut: "Les amoureux", bas: "ont gagné", y: "74%", fin: "amoureux" },
} satisfies Record<string, Plan>;

export function plans({ phase, tour }: Etape, queteId: string | null): Plan[] {
  switch (phase) {
    case "accueil":
      return [scene("ouverture", "Ce soir", "Loup-garou", "30%")];
    case "regles":
      return EXPLICATIONS.map((e) => e.plan);
    case "cartes":
      return [regle("rouge", "Les cartes", ["Une enveloppe chacun.", "Découvre ta carte à l'écart.", "Ne la montre à personne."])];
    case "presentation":
      return [regle("rouge", "Présentez-vous", ["Chacun son tour, devant tout le monde.", "Une phrase : « Je suis villageois ».", "Même les loups."])];
    case "quete": {
      return plansDeQuete(tour, QUETES.find((q) => q.id === queteId) ?? QUETES[0]);
    }
    case "election":
      return [scene("election", `Jour ${tour}`, "L'élection du Maire", "20%")];
    case "assemblee":
      return [
        scene("assemblee", `Jour ${tour}`, "L'assemblée", "78%"),
        regle("bleu", "Le débat", ["Débattez, accusez, défendez-vous.", "Puis chacun écrit un nom sur son papier.", "Le plus de voix sort."]),
      ];
    case "vote":
      return [{ type: "village", titre: "Votez sur papier" }];
    case "nuit":
      return [
        regle("bleu", "La nuit tombe", ["Tout le monde ferme les yeux.", tour === 1 ? "Les loups se reconnaissent." : "Les loups se réveillent.", "Ils choisissent une victime."]),
        scene("nuit", `Nuit ${tour}`, "Le village s'endort", "34%", "-9%"),
        scene("conseil", "Les loups", "ouvrent les yeux", "60%"),
      ];
    case "reveil":
      return [{ type: "village", titre: "Le village se réveille" }];
    case "morts":
      return [scene("quete-morts", `Nuit ${tour}`, "La quête des morts", "22%", "-19%")];
  }
}
