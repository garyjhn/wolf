/** Les règles projetées à chaque étape : des mots clés, le présentateur explique à l'oral. Trois lignes au plus. */
import { QUETES } from "./quetes";
import type { Phase } from "./types";

export interface Regles {
  titre: string;
  lignes: string[];
}

export function reglesProjetees(vue: {
  phase: Phase;
  tour: number;
  quete: { id: string } | null;
  joueurs: unknown[];
  composition: { loups: number };
}): Regles | null {
  switch (vue.phase) {
    case "salle":
      return {
        titre: "Les règles",
        lignes: [
          `${vue.composition.loups} loups se cachent parmi vous.`,
          "Le village gagne s'il les élimine tous.",
          "Les loups gagnent à égalité avec le village.",
        ],
      };
    case "cartes":
      return { titre: "Les cartes", lignes: ["Découvre ta carte à l'écart.", "Maintiens pour la voir.", "Ne la montre à personne."] };
    case "presentation":
      return { titre: "Présentez-vous", lignes: ["Chacun son tour, devant tout le monde.", "Une phrase : « Je suis villageois ».", "Même les loups."] };
    case "quete": {
      const q = QUETES.find((q) => q.id === vue.quete?.id);
      return q ? { titre: q.nom, lignes: q.regles } : { titre: "La quête", lignes: ["Écoutez le présentateur."] };
    }
    case "nuit":
      return {
        titre: "La nuit tombe",
        lignes:
          vue.tour === 1
            ? ["Tout le monde ferme les yeux.", "Les loups se reconnaissent.", "Ils choisissent une victime."]
            : ["Tout le monde ferme les yeux.", "Les loups se réveillent.", "Ils choisissent une victime."],
      };
    case "assemblee":
      return { titre: "L'assemblée", lignes: ["Débattez, accusez, défendez-vous.", "Puis votez sur votre téléphone.", "Le plus de voix sort."] };
    default:
      return null;
  }
}
