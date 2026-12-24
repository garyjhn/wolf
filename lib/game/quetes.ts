/**
 * Le catalogue des quêtes proposées à l'admin. Aucune n'est imposée : il choisit à chaque tour.
 * Les deux premières viennent de la page Notion, les autres des règles maison de Jossua
 * (`maison/quetes.ts`, à modifier là-bas).
 */
import { QUETES_MAISON } from "./maison/quetes";

export interface Quete {
  id: string;
  nom: string;
  /** Lignes affichées sur la présentation : trois au plus. */
  regles: string[];
  gain?: string;
  /**
   * Objets à mémoriser, affichés puis cachés. Leur place est tirée au sort à chaque partie :
   * le repo est public, lire le code ne doit pas donner la réponse.
   */
  objets?: string[];
}

/** Découpe un texte de règle en trois lignes au plus. */
function enLignes(texte: string): string[] {
  const phrases = texte.split(/(?<=\.)\s+/);
  return phrases.length <= 3 ? phrases : [...phrases.slice(0, 2), phrases.slice(2).join(" ")];
}

export const QUETES: Quete[] = [
  {
    id: "objets",
    nom: "Les objets disparus",
    regles: ["Mémorisez les 12 objets.", "La grille se vide.", "Replacez-en 8 au bon endroit."],
    gain: "Une protection contre les loups à la prochaine nuit.",
    objets: ["Clé", "Bougie", "Miroir", "Citron", "Foulard", "Montre", "Verre", "Carte", "Plume", "Boussole", "Cadenas", "Pomme"],
  },
  {
    id: "scelles",
    nom: "Les trois scellés",
    regles: ["Trois équipes.", "Une enveloppe chacune.", "Un code à trois chiffres."],
    gain: "Deux joueurs de camps opposés sont désignés.",
  },
  ...QUETES_MAISON.filter((q) => !q.enReserve).map((q) => ({ id: q.id, nom: q.nom, regles: enLignes(q.regle) })),
];
