import type { Plan, Scene } from "./deroule";

/**
 * Les slides du début : un dessin et un nom, les maîtres du jeu expliquent par-dessus.
 * `memo` reste dans /mj. Lisa n'y est pas : c'est une surprise.
 */
export interface Explication {
  nom: string;
  memo: string;
  /** Identifiant dans lib/game/contenu.ts : /mj affiche alors le texte du rôle de la partie. */
  role?: string;
  plan: Plan;
}

const slide = (nom: string, scene: Scene, haut: string, memo: string, place: { y: string; x?: string }, role?: string): Explication =>
  ({ nom, memo, role, plan: { type: "scene", scene, haut, bas: nom, ...place } });
const A_GAUCHE = { y: "24%", x: "-24%" };
const EN_HAUT = { y: "15%" };

export const EXPLICATIONS: Explication[] = [
  {
    nom: "Le but",
    memo: "Le village cherche les loups. Les loups se cachent, même quand ils parlent.",
    plan: { type: "regle", lumiere: "rouge", titre: "Les règles", lignes: ["3 loups se cachent parmi vous.", "Le village gagne s'il les élimine tous.", "Les loups gagnent à égalité avec le village."] },
  },
  slide("Une journée", "regles-journee", "Les règles", "Le jour, une quête. Puis l'assemblée et le vote. La nuit, les loups frappent. Pas de vote le premier jour.", EN_HAUT),
  slide("Les quêtes", "regles-quete", "Le jour", "Une quête réussie donne un rôle au village. Les loups ont intérêt à la faire rater, sans se faire voir.", A_GAUCHE),
  slide("Loup-garou", "conseil", "Les rôles", "Chaque nuit, les loups choisissent ensemble une victime.", { y: "60%" }, "loup"),
  slide("Villageois", "role-villageois", "Les rôles", "Pas de pouvoir : il observe, il débat, il vote. Il peut gagner un rôle grâce aux quêtes.", A_GAUCHE),
  slide("Voyante", "role-voyante", "Les rôles", "Chaque nuit, elle découvre le rôle d'un joueur.", A_GAUCHE, "voyante"),
  slide("Sorcière", "role-sorciere", "Les rôles", "Une potion pour sauver, une pour tuer.", A_GAUCHE, "sorciere"),
  slide("Cupidon", "role-cupidon", "Les rôles", "La première nuit, il désigne deux amoureux. Si l'un meurt, l'autre aussi.", A_GAUCHE, "cupidon"),
  slide("Petite fille", "role-petite-fille", "Les rôles", "Elle peut espionner les loups pendant leur conseil.", A_GAUCHE, "petite-fille"),
  slide("Le Maire", "role-maire", "En plus de sa carte", "Élu le premier jour. Il tranche les égalités. S'il meurt, il choisit son successeur.", A_GAUCHE),
  slide("Pires ennemis", "role-ennemis", "En plus de leur carte", "Deux joueurs tirés au sort. Chacun a trois assemblées pour faire éliminer l'autre.", A_GAUCHE),
  slide("Les morts", "regles-morts", "Les règles", "Leur carte est montrée à tous. La nuit, ils ferment les yeux. Ils jouent encore dans les quêtes.", EN_HAUT),
  slide("Un mort peut revenir", "quete-morts", "Les règles", "Une quête rien que pour les morts : le gagnant revient en jeu, avec une nouvelle carte.", { y: "22%", x: "-19%" }),
];
