import type { Phase } from "./deroule"

/** Ce que le maître du jeu dit et fait à chaque étape. Affiché dans /mj seulement. */
export const CONDUITE: Record<Phase, { dire: string; faire: string }> = {
  accueil: { dire: "Bienvenue au village.", faire: "Tout le monde s'installe. Vérifie les joueurs, puis distribue les rôles." },
  regles: { dire: "Trois loups se cachent parmi vous.", faire: "Explique les règles à l'oral, l'écran donne les mots clés." },
  cartes: { dire: "Découvre ta carte à l'écart. Ne la montre à personne.", faire: "Donne à chacun la carte tirée dans l'onglet Rôles." },
  presentation: { dire: "Chacun son tour, dites : je suis villageois.", faire: "L'écran montre les joueurs un par un, dans l'ordre de la liste. Tout le monde passe, même les loups." },
  quete: { dire: "Le village a une quête.", faire: "Explique la règle et lance le chrono si besoin. Si le village réussit, donne-lui un rôle." },
  election: { dire: "Le village élit son Maire.", faire: "Tout le monde vote. Le premier devient Maire et tranche les égalités. Le deuxième devient Lisa. Note-les ici." },
  assemblee: { dire: "Le village se réunit. Qui part ce soir ?", faire: "Laisse le débat se faire. Lisa agit juste après, avant le vote." },
  vote: { dire: "Écrivez un nom.", faire: "Compte les voix, puis annonce le départ du joueur choisi." },
  nuit: { dire: "Le village s'endort. Fermez les yeux.", faire: "Quand tout le monde a les yeux fermés, appelle les rôles un par un avec le bouton." },
  reveil: { dire: "Le village se réveille. Ouvrez les yeux.", faire: "Annonce la victime depuis la liste, s'il y en a une." },
  morts: { dire: "Les morts ont une chance de revenir.", faire: "Seuls les morts jouent. Le gagnant revient en vie avec la carte d'un mort, tirée en secret." },
}
