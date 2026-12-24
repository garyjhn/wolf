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
    id: "mot-mystere",
    nom: "Le mot mystère",
    regle: "Un joueur va au pupitre, voit le mot et donne un seul mot en indice : le canapé se concerte et une personne répond. Trouvé ou raté, il va sur le côté et celle qui a répondu prend sa place : mot suivant si c'est trouvé, même mot sinon. Trouvez les 3 mots avec au moins une personne encore sur le canapé.",
    note: "Prépare 3 mots et un pupitre.",
  },
  {
    id: "mime",
    nom: "Mime ton bail",
    regle: "Mettez-vous en file indienne. Retourne-toi et mime au suivant. Le dernier doit trouver.",
    note: "Prépare le mot ou la phrase à mimer.",
  },
  {
    id: "quiz-video",
    nom: "Guette guette",
    regle: "Regardez bien la vidéo. Répondez aux questions sur ses détails.",
    note: "Prépare la vidéo et les questions.",
  },
  {
    id: "enigme",
    nom: "Ton gros crâne là",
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
