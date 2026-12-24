import { VILLAGEOIS } from "./contenu"
import type { Joueur, Partie } from "./partie"
import { cupidonRejoue, revenantAReveiller } from "./retour"
import { estImmortel, TOURS_DE_DUEL } from "./statuts"

/** Qui le maître du jeu réveille, et ce qu'il dit. Affiché dans /mj seulement. */
export interface Appel {
  id: string
  nom: string
  dire: string
  faire: string
  /** La phrase qui rendort. */
  fin: string
  /** Après un retour : qui se réveille, ou personne si le rôle est mort et que l'appel fait semblant. */
  reveilles?: string[]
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
 * On n'appelle que les rôles tenus par un joueur en vie. Après un retour, on appelle aussi les rôles morts,
 * pour faire semblant : sinon, rappeler un rôle mort dirait quelle carte le revenant a tirée.
 */
export function appelsDeNuit(p: Partie): Appel[] {
  const premiere = p.tour === 1
  // Cartes données à la main, sans passer par le site : on appelle les rôles de départ.
  const sansRoles = p.joueurs.every((j) => j.role === null)
  const enJeu = (id: string) => p.joueurs.some((j) => j.vivant && j.role === id)
  const apresRetour = Boolean(p.retour && p.tour > p.retour.tour)
  const revenant = revenantAReveiller(p)
  const aExiste = (id: string) => p.joueurs.some((j) => j.role === id || j.vies?.some((v) => v.role === id))
  const roles = p.roles.filter(
    (r) =>
      (r.nuit === "chaque" || (r.nuit === "premiere" && premiere)) &&
      (enJeu(r.id) || (sansRoles && r.origine === "depart") || (apresRetour && aExiste(r.id))),
  )
  const appels = roles.map(({ id, nom, texte }): Appel => {
    const { dire = `${nom}, ouvre les yeux.`, faire = texte, fin = `${nom}, ferme les yeux.` } = TEXTES[id] ?? {}
    const appel = { id, nom: id === "loup" ? "Les loups" : nom, dire, fin }
    if (!apresRetour) return { ...appel, faire: [faire, ...(id === "loup" ? pourLesLoups(p, enJeu) : [])].join(" ") }
    const reveilles = p.joueurs.filter((j) => j.vivant && j.role === id).map((j) => j.nom)
    if (reveilles.length === 0) return { ...appel, reveilles, faire: "Personne ne se réveille. Dis tes phrases comme d'habitude." }
    return { ...appel, reveilles, faire: [faire, ...(id === "loup" ? pourLesLoups(p, enJeu) : []), ...pourLeRevenant(p, id)].join(" ") }
  })
  if (revenant) appels.unshift(appelDuRevenant(p, revenant))
  if (!premiere) return appels
  const cupidon = appels.findIndex((a) => a.id === "cupidon")
  appels.splice(cupidon + 1, 0, ...(cupidon >= 0 ? [AMOUREUX] : []), ENNEMIS)
  return appels
}

function pourLesLoups(p: Partie, enJeu: (id: string) => boolean): string[] {
  return [
    ...(p.tour === 1 ? ["C'est aussi là qu'ils se reconnaissent."] : []),
    ...(enJeu("petite-fille") ? ["La Petite fille peut entrouvrir les yeux."] : []),
    ...p.joueurs.filter((j) => estImmortel(p, j.id)).map((j) => `${j.nom} est le Chad, intouchable : s'ils le visent, rien ne se passe.`),
  ]
}

/** Les mêmes mots quelle que soit la carte : tout le village entend. */
function appelDuRevenant(p: Partie, { nom, role }: Joueur): Appel {
  const carte = role === VILLAGEOIS ? "Villageois" : (p.roles.find((r) => r.id === role)?.nom ?? "à choisir dans l'onglet Rôles")
  const suite =
    role !== "cupidon"
      ? "Il ou elle jouera à l'appel de son rôle, s'il y en a un."
      : cupidonRejoue(p)
        ? "Il ou elle montre deux joueurs du doigt : note-les ici, puis touche leur épaule sans un mot pour qu'ils se voient."
        : "Un amoureux du premier couple est encore en vie : ce Cupidon est simple villageois."
  return {
    id: "revenant",
    nom: "Le revenant",
    dire: "Le revenant, ouvre les yeux. Voici ta nouvelle carte.",
    faire: `Montre à ${nom} sa carte : ${carte}. ${suite}`,
    fin: "Le revenant, ferme les yeux.",
    reveilles: [nom],
  }
}

function pourLeRevenant(p: Partie, role: string): string[] {
  const j = p.joueurs.find((k) => k.id === p.retour?.joueur && k.vivant && k.role === role)
  if (!j) return []
  return [
    ...(role === "loup" && revenantAReveiller(p) ? [`${j.nom} rejoint les loups cette nuit : ils se découvrent.`] : []),
    ...(role === "sorciere" ? [`${j.nom} a reçu deux potions neuves en revenant.`] : []),
  ]
}
