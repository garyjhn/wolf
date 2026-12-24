import type { Role } from "./types";

export const LOUP: Role = {
  id: "loup",
  nom: "Loup-garou",
  camp: "loups",
  pouvoir: "Au conseil des loups, choisis une cible avec ta meute.",
  visuel: "loup",
};

export const VILLAGEOIS: Role = {
  id: "villageois",
  nom: "Villageois",
  camp: "village",
  pouvoir: "Observe, débats et vote pour démasquer les loups.",
  visuel: "villageois",
};

/**
 * Rôles que le présentateur peut cocher avant de distribuer. Aucun n'est coché d'office.
 * Pour en ajouter un : une entrée ici. Les pouvoirs sont arbitrés à voix haute, pas par le code.
 */
export const ROLES_SPECIAUX: Role[] = [
  {
    id: "voyante",
    nom: "Voyante",
    camp: "village",
    pouvoir: "Demande au présentateur le camp d'un joueur.",
    visuel: "oeil",
  },
  {
    id: "guerisseuse",
    nom: "Guérisseuse",
    camp: "village",
    pouvoir: "Une seule fois, sauve la victime des loups.",
    visuel: "fiole",
  },
  {
    id: "chasseur",
    nom: "Chasseur",
    camp: "village",
    pouvoir: "Si tu sors, tu entraînes quelqu'un avec toi.",
    visuel: "arc",
  },
];

export function loupsConseilles(nbJoueurs: number): number {
  if (nbJoueurs >= 12) return 3;
  if (nbJoueurs >= 7) return 2;
  return 1;
}
