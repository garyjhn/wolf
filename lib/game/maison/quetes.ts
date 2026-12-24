export interface QueteMaison {
  id: string
  nom: string
  regle: string
  enReserve?: true
}

export const QUETES_MAISON: readonly QueteMaison[] = [
  {
    id: "amours",
    nom: "Les Amours",
    regle: "3 joueurs isolés choisissent un nom en réponse à une question perso. Le village devine lequel. Round 1 ou 2.",
  },
  {
    id: "tailles",
    nom: "Le classement par taille",
    regle: "Tous assis, le village classe tout le monde du plus grand au plus petit. On se lève pour vérifier.",
  },
  {
    id: "mime",
    nom: "Le téléphone arabe mimé",
    regle: "En file indienne, chacun mime au suivant le mot ou la phrase. Le dernier doit trouver.",
  },
  { id: "quiz-video", nom: "Le quiz vidéo", regle: "On regarde la vidéo, puis le village répond à des questions sur ses détails." },
  {
    id: "enigme",
    nom: "La chasse à l'énigme",
    regle: "Chaque énigme mène à la suivante. Le village doit trouver l'objet caché dans le temps imparti.",
  },
  {
    id: "mot-mystere",
    nom: "Le mot mystère",
    regle: "Un joueur devine un mot grâce aux indices d'un seul mot des autres. Les indices identiques sont éliminés.",
  },
  { id: "jongles", nom: "Les jongles", regle: "Tout le monde doit faire 3 jongles avec un ballon de foot." },
  { id: "paniers", nom: "Les paniers", regle: "Les joueurs choisis ont 3 essais chacun pour marquer un panier." },
  {
    id: "tableaux",
    nom: "Les tableaux",
    regle: "Les tableaux du salon ont été retirés. Le village les remet exactement comme ils étaient.",
  },
  {
    id: "dessin-telephone",
    nom: "Le dessin téléphone",
    regle: "On alterne dessin et mot. Le mot doit arriver intact au bout de la chaîne.",
    enReserve: true,
  },
]
