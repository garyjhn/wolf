/**
 * Le déroulé de la soirée (voir DEROULE.md) et les textes projetés. Trois lignes au plus par écran :
 * le présentateur explique à l'oral.
 */
import { QUETES } from "../game/quetes";

export type Phase = "accueil" | "regles" | "cartes" | "presentation" | "quete" | "nuit" | "reveil" | "assemblee" | "vote";

export interface Etape {
  phase: Phase;
  /** 0 avant le premier tour. */
  tour: number;
}

export const TOURS_MAX = 6;

/** Tour 1 : quête puis nuit, sans assemblée. Ensuite : quête, assemblée, vote, nuit. */
export const ETAPES: Etape[] = [
  ...(["accueil", "regles", "cartes", "presentation"] as const).map((phase) => ({ phase, tour: 0 })),
  ...Array.from({ length: TOURS_MAX }, (_, i) => i + 1).flatMap((tour) =>
    (["quete", "assemblee", "vote", "nuit", "reveil"] as const)
      .filter((phase) => tour > 1 || (phase !== "assemblee" && phase !== "vote"))
      .map((phase) => ({ phase, tour })),
  ),
];

export const NOM_PHASE: Record<Phase, string> = {
  accueil: "Arrivée",
  regles: "Les règles",
  cartes: "Les cartes",
  presentation: "Je suis villageois",
  quete: "Quête",
  nuit: "Nuit des loups",
  reveil: "Réveil",
  assemblee: "Assemblée",
  vote: "Vote",
};

export interface Ecran {
  titre: string;
  /** Lignes du parchemin ; vide : on montre seulement le village. */
  lignes: string[];
  /** Titre affiché au-dessus du village. */
  village: string;
}

export function ecran({ phase, tour }: Etape, queteId: string | null): Ecran {
  switch (phase) {
    case "accueil":
      return { titre: "Loup-Garou", lignes: [], village: "Loup-Garou" };
    case "regles":
      return {
        titre: "Les règles",
        lignes: ["3 loups se cachent parmi vous.", "Le village gagne s'il les élimine tous.", "Les loups gagnent à égalité avec le village."],
        village: "Le village",
      };
    case "cartes":
      return { titre: "Les cartes", lignes: ["Une enveloppe chacun.", "Découvre ta carte à l'écart.", "Ne la montre à personne."], village: "Les cartes" };
    case "presentation":
      return { titre: "Présentez-vous", lignes: ["Chacun son tour, devant tout le monde.", "Une phrase : « Je suis villageois ».", "Même les loups."], village: "Je suis villageois" };
    case "quete": {
      const q = QUETES.find((q) => q.id === queteId);
      return { titre: q?.nom ?? "La quête", lignes: q?.regles ?? ["Écoutez le présentateur."], village: q?.nom ?? "La quête" };
    }
    case "nuit":
      return {
        titre: "La nuit tombe",
        lignes: ["Tout le monde ferme les yeux.", tour === 1 ? "Les loups se reconnaissent." : "Les loups se réveillent.", "Ils choisissent une victime."],
        village: "Le village s'endort",
      };
    case "reveil":
      return { titre: "Le réveil", lignes: [], village: "Le village se réveille" };
    case "assemblee":
      return { titre: "L'assemblée", lignes: ["Débattez, accusez, défendez-vous.", "Puis chacun écrit un nom.", "Le plus de voix sort."], village: "L'assemblée" };
    case "vote":
      return { titre: "Le vote", lignes: [], village: "Écrivez un nom" };
  }
}
