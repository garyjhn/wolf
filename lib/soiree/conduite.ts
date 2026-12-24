import type { Phase } from "./deroule"

/** Ce que le maître du jeu dit et fait à chaque étape. Affiché dans /mj seulement. */
export const CONDUITE: Record<Phase, { dire: string; faire: string }> = {
  accueil: { dire: "Bienvenue au village.", faire: "Tout le monde s'installe. Vérifie les joueurs, puis distribue les rôles." },
  regles: { dire: "Trois loups se cachent parmi vous.", faire: "Un slide par idée : tu expliques par-dessus." },
  cartes: { dire: "Prenez vos téléphones et scannez.", faire: "Chacun touche son prénom puis « Je suis prêt ». Quand tout le monde est prêt, commence." },
  presentation: { dire: "Lève-toi, regarde ta carte, puis dis : je suis villageois.", faire: "Appelle les joueurs un par un : la carte s'ouvre sur son téléphone quand son prénom s'affiche." },
  quete: { dire: "Le village a une quête.", faire: "Explique la règle et lance le chrono si besoin. À la fin, annonce le résultat." },
  election: { dire: "Le village élit son Maire.", faire: "Tout le monde vote. Le premier devient Maire et tranche les égalités. Le deuxième devient Lisa. Note-les ici." },
  assemblee: { dire: "Le village se réunit. Qui part ce soir ?", faire: "Un appui par temps : l’assemblée, qui ne vote pas, le débat, puis le vote." },
  vote: { dire: "Chacun écrit un nom sur son papier.", faire: "Compte les voix, puis annonce le départ du joueur choisi." },
  nuit: { dire: "Le village s'endort. Fermez les yeux.", faire: "Quand tout le monde a les yeux fermés, appelle les rôles un par un avec le bouton." },
  reveil: { dire: "Le village se réveille. Ouvrez les yeux.", faire: "Annonce la victime depuis la liste, s'il y en a une." },
  morts: { dire: "Les morts ont une chance de revenir.", faire: "Seuls les morts jouent. Le gagnant revient en vie avec la carte d'un mort, tirée en secret." },
}
