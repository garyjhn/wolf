/**
 * Le catalogue des quêtes proposées à l'admin. Aucune n'est imposée : il choisit à chaque tour.
 * Ce sont les 8 quêtes choisies par Jossua (`maison/quetes.ts`, à modifier là-bas).
 */
import { QUETES_MAISON } from "./maison/quetes";

/** La quête qui se regarde : la vidéo est choisie sur l'ordinateur du projecteur, jamais envoyée au site. */
export const QUETE_VIDEO = "quiz-video";

/** Les Djamal ont gardé leur ancien identifiant, pour les parties enregistrées. */
export const DJAMAL = "amours";

export interface Quete {
  id: string;
  nom: string;
  /** Ce que les maîtres du jeu expliquent, affiché dans /mj : trois lignes au plus. */
  regles: string[];
  gain?: string;
  /** Aide-mémoire affiché dans /mj, jamais sur l'écran projeté. */
  note?: string;
  /** Ce que les maîtres du jeu écrivent dans /mj : questions, réponses... Gardé dans la base, jamais dans le code, qui est public. */
  privee?: string;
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

const ANCIENS_NOMS: Record<string, string> = { [DJAMAL]: "Les Amours", tailles: "Le classement par taille", mime: "Le téléphone arabe mimé", "quiz-video": "Le quiz vidéo", enigme: "La chasse à l'énigme" };

/** Les textes d'origine de la quête des Djamal, qui s'est appelée « Les Amours ». */
const ANCIENNES_REGLES = [
  "3 joueurs s'isolent. Ils choisissent un nom en réponse à une question. Devinez lequel.",
  "3 joueurs s'isolent, et tout le monde entend la même question. Les 3 choisissent leur réponse, au village de la deviner.",
];

/** Le mot mystère se jouait avec des indices écrits. */
const ANCIEN_MOT_MYSTERE = {
  regles: "Un joueur doit deviner un mot. Chacun écrit un indice d'un seul mot. Les indices identiques sont éliminés.",
  note: "Prépare le mot à deviner, des feuilles et des stylos.",
};

/** Le mot mystère se propose en troisième. L'ordre de la liste ne change rien aux quêtes déjà choisies. */
function enTroisieme(quetes: Quete[]): Quete[] {
  const mot = quetes.find((q) => q.id === "mot-mystere");
  if (!mot || quetes.indexOf(mot) <= 2) return quetes;
  const autres = quetes.filter((q) => q !== mot);
  return [...autres.slice(0, 2), mot, ...autres.slice(2)];
}

/** Une partie commencée garde ses quêtes : les noms et les textes changés suivent, sauf ce qui a été réécrit à la main. */
export function renommer(quetes: Quete[]): Quete[] {
  return enTroisieme(quetes).map((q) => {
    const actuelle = QUETES.find((c) => c.id === q.id);
    if (!actuelle) return q;
    const { regles, note } = actuelle;
    if (q.id === "mot-mystere")
      return {
        ...q,
        regles: q.regles.join(" ") === ANCIEN_MOT_MYSTERE.regles ? regles : q.regles,
        note: q.note === ANCIEN_MOT_MYSTERE.note ? note : q.note,
      };
    if (!(q.id in ANCIENS_NOMS)) return q;
    const nom = q.nom === ANCIENS_NOMS[q.id] ? actuelle.nom : q.nom;
    if (q.id !== DJAMAL) return { ...q, nom };
    return { ...q, note, nom, regles: ANCIENNES_REGLES.includes(q.regles.join(" ")) ? regles : q.regles };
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
