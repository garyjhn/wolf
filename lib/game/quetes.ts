/** Quêtes proposées (pas encore validées). Le présentateur choisit celle qu'il lance. */
export interface Quete {
  id: string;
  nom: string;
  consigne: string;
  gain: string;
  /**
   * Objets à mémoriser, affichés à l'écran puis cachés. Leur place est tirée au sort à chaque partie :
   * le repo est public, lire le code ne doit pas donner la réponse.
   */
  objets?: string[];
}

export const QUETES: Quete[] = [
  {
    id: "objets",
    nom: "Les objets disparus",
    consigne: "Mémorisez la grille, puis replacez au moins 8 objets sur 12.",
    gain: "Une protection contre les loups au prochain conseil.",
    objets: ["Clé", "Bougie", "Miroir", "Citron", "Foulard", "Montre", "Verre", "Carte", "Plume", "Boussole", "Cadenas", "Pomme"],
  },
  {
    id: "scelles",
    nom: "Les trois scellés",
    consigne: "Trois équipes, trois enveloppes, un code à trois chiffres.",
    gain: "Deux joueurs de camps opposés sont désignés.",
  },
];
