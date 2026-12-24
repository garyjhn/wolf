import { QUETES } from "../game/quetes";
import type { VueBase } from "../game/vues";

export const NOM_CAMP = { loups: "Loup-garou", village: "Village" } as const;

export function sortant(vue: VueBase) {
  return vue.joueurs.find((j) => j.id === vue.annonce?.joueurId) ?? null;
}

/** Titre et sous-titre du moment, communs aux téléphones et à l'écran. */
export function moment(vue: VueBase): { titre: string; sous: string } {
  switch (vue.phase) {
    case "salle":
      return { titre: "Le village se réunit", sous: "Attendez tout le monde." };
    case "cartes":
      return { titre: "Les cartes", sous: "Chacun découvre la sienne, sans témoin." };
    case "presentation":
      return { titre: "Je suis villageois", sous: "Chacun vient le dire devant tout le monde." };
    case "libre":
      return { titre: "Moment libre", sous: "Un verre, des soupçons." };
    case "nuit":
      return { titre: "Conseil des loups", sous: "Le village ferme les yeux." };
    case "reveil":
    case "resultat": {
      const j = sortant(vue);
      if (j) return { titre: `${j.nom} quitte le village`, sous: j.camp ? NOM_CAMP[j.camp] : "" };
      return vue.phase === "reveil"
        ? { titre: "La nuit a été calme", sous: "Personne n'est sorti." }
        : { titre: "Personne ne sort", sous: "Le village reste au complet." };
    }
    case "quete": {
      const q = QUETES.find((q) => q.id === vue.quete?.id);
      return { titre: q?.nom ?? "La quête", sous: q?.regles.join(" ") ?? "Écoutez le présentateur." };
    }
    case "assemblee":
      return { titre: "L'assemblée", sous: "Débattez." };
    case "vote":
      return { titre: "Le vote", sous: "Qui doit sortir ?" };
    case "fin":
      return vue.vainqueur === "loups"
        ? { titre: "Les loups gagnent", sous: "Le village est tombé." }
        : { titre: "Le village gagne", sous: "Plus un seul loup." };
  }
}
