/**
 * Le catalogue des quêtes proposées à l'admin. Aucune n'est imposée : il choisit à chaque tour.
 * Ce sont les 8 quêtes choisies par Jossua (`maison/quetes.ts`, à modifier là-bas).
 */
import { QUETES_MAISON } from "./maison/quetes";

export interface Quete {
  id: string;
  nom: string;
  /** Lignes affichées sur la présentation : trois au plus. */
  regles: string[];
  gain?: string;
  /** Aide-mémoire affiché dans /mj, jamais sur l'écran projeté. */
  note?: string;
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

/** Une partie commencée garde ses quêtes : celle qui a changé de nom suit, sauf ce qui a été réécrit à la main. */
export function renommer(quetes: Quete[]): Quete[] {
  return quetes.map((q) => {
    if (q.id !== "amours" || q.nom !== "Les Amours") return q;
    const { nom, regles } = QUETES.find((c) => c.id === q.id)!;
    return { ...q, nom, regles: q.regles.join(" ") === "3 joueurs s'isolent. Ils choisissent un nom en réponse à une question. Devinez lequel." ? regles : q.regles };
  });
}

/** Quêtes de la page Notion, mises de côté. Pour en jouer une, l'ajouter à QUETES. */
export const QUETES_EN_RESERVE: Quete[] = [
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
];

/** Chaque quête réussie fait gagner un rôle, donné ensuite à une personne. */
const GAIN = "Un rôle pour le village.";

export const QUETES: Quete[] = QUETES_MAISON.filter((q) => !q.enReserve).map((q) => ({
  id: q.id,
  nom: q.nom,
  regles: enLignes(q.regle),
  gain: GAIN,
  note: q.note,
}));
