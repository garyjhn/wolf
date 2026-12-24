/** Déroulé de la soirée. Un tour enchaîne les phases de TOUR, dans l'ordre. */
export type Phase =
  | "ouverture"
  | "libre"
  | "nuit"
  | "reveil"
  | "quete"
  | "assemblee"
  | "victoire-village"
  | "victoire-loups"

export const TOUR = ["libre", "nuit", "reveil", "quete", "assemblee"] as const satisfies readonly Phase[]

interface FichePhase {
  /** Dans l'espace maître du jeu. */
  nom: string
  /** En grand sur l'écran projeté. */
  titre: string
  /** À lire à voix haute. */
  dire: string
  /** Aide-mémoire du maître du jeu. */
  faire: string
  /** Morceau de la bande originale, identifiant YouTube. */
  musique: string
}

export const PHASES: Record<Phase, FichePhase> = {
  ouverture: {
    nom: "Ouverture",
    titre: "Loup-Garou",
    dire: "Bienvenue au village.",
    faire: "Tout le monde s'installe. Vérifie les joueurs, puis distribue les rôles.",
    musique: "QGU4jW4GYTU",
  },
  libre: {
    nom: "Moment libre",
    titre: "Moment libre",
    dire: "Le village est à vous. Parlez-vous, méfiez-vous.",
    faire: "Laisse les apartés se faire. Passe à la nuit quand les discussions retombent.",
    musique: "81LqDUor82Y",
  },
  nuit: {
    nom: "Conseil des loups",
    titre: "Le village s’endort",
    dire: "Le village s'endort. Fermez les yeux.",
    faire: "Appelle un par un les rôles de nuit ci-dessous.",
    musique: "CVu0L-WEnNQ",
  },
  reveil: {
    nom: "Réveil",
    titre: "Le village se réveille",
    dire: "Le village se réveille. Ouvrez les yeux.",
    faire: "Annonce la victime depuis la liste des joueurs, s'il y en a une.",
    musique: "RHz3A3xRxFs",
  },
  quete: {
    nom: "Quête",
    titre: "Quête",
    dire: "Le village a une quête.",
    faire: "Choisis la quête, explique la règle, puis lance le timer si elle en a besoin.",
    musique: "BqLI-WY-GnQ",
  },
  assemblee: {
    nom: "Assemblée",
    titre: "L’assemblée",
    dire: "Le village se réunit autour du feu. Qui part ce soir ?",
    faire: "Débat, puis vote. Désigne le joueur choisi, puis annonce son départ.",
    musique: "zW76jChi4Oo",
  },
  "victoire-village": {
    nom: "Le village gagne",
    titre: "Le village a gagné",
    dire: "Le soleil se lève. Le village a gagné.",
    faire: "Révèle les rôles de tout le monde.",
    musique: "jC15f0vl7Xw",
  },
  "victoire-loups": {
    nom: "Les loups gagnent",
    titre: "Les loups ont gagné",
    dire: "Le feu s'éteint. Les loups ont gagné.",
    faire: "Révèle les rôles de tout le monde.",
    musique: "jC15f0vl7Xw",
  },
}

export const estPhase = (valeur: unknown): valeur is Phase => typeof valeur === "string" && Object.hasOwn(PHASES, valeur)
