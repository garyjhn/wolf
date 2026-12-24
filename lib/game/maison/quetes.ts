export interface QueteMaison {
  id: string
  nom: string
  /** Trois phrases au plus : une par ligne à l'écran. */
  regle: string
  /** Pour les maîtres du jeu seulement. */
  note?: string
  enReserve?: true
}

export const QUETES_MAISON: readonly QueteMaison[] = [
  {
    // L'id d'origine reste : les parties déjà commencées le contiennent.
    id: "amours",
    nom: "Les Djamal",
    regle: "3 joueurs s'isolent : à chaque question, le village devine leur réponse. À chaque erreur, 3 villageois passent le mur : s'il n'en reste aucun, c'est perdu.",
    note: "À jouer au jour 1 ou 2. Prépare les questions perso.",
  },
  {
    id: "tailles",
    nom: "Les pyramides de Kellogg's",
    regle: "Restez tous assis. Classez tout le monde du plus grand au plus petit. Vous avez 3 minutes.",
    note: "Lance le chrono sur 3 min, puis tout le monde se lève pour vérifier.",
  },
  {
    id: "mime",
    nom: "Le téléphone arabe mimé",
    regle: "Mettez-vous en file indienne. Retourne-toi et mime au suivant. Le dernier doit trouver.",
    note: "Prépare le mot ou la phrase à mimer.",
  },
  {
    id: "quiz-video",
    nom: "Le quiz vidéo",
    regle: "Regardez bien la vidéo. Répondez aux questions sur ses détails.",
    note: "Prépare la vidéo et les questions.",
  },
  {
    id: "enigme",
    nom: "La chasse à l'énigme",
    regle: "Chaque énigme mène à la suivante. Trouvez l'objet caché. Le temps est compté.",
    note: "Prépare les énigmes, cache l'objet et choisis la durée du chrono.",
  },
  {
    id: "tableaux",
    nom: "Les tableaux",
    regle: "Les tableaux du salon ont disparu. Remettez-les exactement à leur place. Les morts peuvent participer.",
    note: "Prends une photo de chaque mur avant de les retirer.",
  },
  {
    id: "mot-mystere",
    nom: "Le mot mystère",
    regle: "Un joueur doit deviner un mot. Chacun écrit un indice d'un seul mot. Les indices identiques sont éliminés.",
    note: "Prépare le mot à deviner, des feuilles et des stylos.",
  },
  {
    id: "paniers",
    nom: "Les paniers",
    regle: "Les joueurs choisis s'avancent. 3 essais chacun pour marquer.",
    note: "Choisis les tireurs et le nombre de paniers à réussir.",
  },
  {
    id: "dessin-telephone",
    nom: "Le dessin téléphone",
    regle: "On alterne dessin et mot. Le mot doit arriver intact au bout de la chaîne.",
    enReserve: true,
  },
]
