import type { Partie } from "./partie"
import { etatDuel, TOURS_DE_DUEL } from "./statuts"

/** Qui le maître du jeu réveille, et ce qu'il dit. Affiché dans /mj seulement. */
export interface Appel {
  id: string
  nom: string
  dire: string
  faire: string
  /** La phrase qui rendort. */
  fin: string
}

const TEXTES: Record<string, Pick<Appel, "dire" | "faire"> & { fin?: string }> = {
  cupidon: {
    dire: "Cupidon, ouvre les yeux. Désigne deux amoureux.",
    faire: "Il montre deux joueurs du doigt, et peut se choisir. Note-les ici.",
  },
  voyante: {
    dire: "Voyante, ouvre les yeux. De qui veux-tu connaître la carte ?",
    faire: "Elle désigne un joueur. Montre-lui son rôle sans rien dire.",
  },
  loup: {
    dire: "Loups-garous, ouvrez les yeux. Choisissez votre victime.",
    faire: "Ils se mettent d'accord en silence. Retiens la victime, tu l'annonceras au réveil.",
    fin: "Loups-garous, fermez les yeux.",
  },
  sorciere: {
    dire: "Sorcière, ouvre les yeux. Voici la victime. Veux-tu la sauver ? Veux-tu tuer quelqu'un ?",
    faire: "Montre-lui la victime des loups. Chaque potion ne sert qu'une fois dans la partie.",
  },
}

const AMOUREUX: Appel = {
  id: "amoureux",
  nom: "Les amoureux",
  dire: "Je touche l'épaule des deux amoureux. Ouvrez les yeux et regardez-vous.",
  faire: "Ils se reconnaissent, sans montrer leur carte. Si l'un meurt, l'autre aussi.",
  fin: "Les amoureux, fermez les yeux.",
}

const ENNEMIS: Appel = {
  id: "ennemis",
  nom: "Les pires ennemis",
  dire: "Je touche l'épaule des deux pires ennemis. Ouvrez les yeux et regardez-vous.",
  faire: `Tire-les au sort ici avant de parler. Chacun a ${TOURS_DE_DUEL} assemblées pour faire éliminer l'autre, et ne doit le dire à personne.`,
  fin: "Les pires ennemis, fermez les yeux.",
}

/**
 * Les appels de la nuit, dans l'ordre classique : Cupidon, les amoureux, la Voyante, les loups, la Sorcière.
 * Les pires ennemis passent après les amoureux. L'ordre des rôles est celui de l'onglet Rôles.
 * On n'appelle que les rôles tenus par un joueur en vie.
 */
export function appelsDeNuit(p: Partie): Appel[] {
  const premiere = p.tour === 1
  // Cartes données à la main, sans passer par le site : on appelle les rôles de départ.
  const sansRoles = p.joueurs.every((j) => j.role === null)
  const enJeu = (id: string) => p.joueurs.some((j) => j.vivant && j.role === id)
  const roles = p.roles.filter(
    (r) => (r.nuit === "chaque" || (r.nuit === "premiere" && premiere)) && (enJeu(r.id) || (sansRoles && r.origine === "depart")),
  )
  const appels = roles.map(({ id, nom, texte }): Appel => {
    const { dire = `${nom}, ouvre les yeux.`, faire = texte, fin = `${nom}, ferme les yeux.` } = TEXTES[id] ?? {}
    return { id, nom: id === "loup" ? "Les loups" : nom, dire, faire: id === "loup" ? [faire, ...pourLesLoups(p, enJeu)].join(" ") : faire, fin }
  })
  if (!premiere) return appels
  const cupidon = appels.findIndex((a) => a.id === "cupidon")
  appels.splice(cupidon + 1, 0, ...(cupidon >= 0 ? [AMOUREUX] : []), ENNEMIS)
  return appels
}

function pourLesLoups(p: Partie, enJeu: (id: string) => boolean): string[] {
  return [
    ...(p.tour === 1 ? ["C'est aussi là qu'ils se reconnaissent."] : []),
    ...(enJeu("petite-fille") ? ["La Petite fille peut entrouvrir les yeux."] : []),
    ...(etatDuel(p)?.type === "immortel" ? ["Un joueur est immortel cette nuit : s'ils le visent, il survit."] : []),
  ]
}
