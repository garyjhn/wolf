# Consignes pour les agents de code

Site d'une soirée Loup-Garou entre amis, projeté au salon. Interface en français.
La présentation au clavier (`/clavier`) est autonome : tout se passe dans le navigateur du présentateur.
L'espace des maîtres du jeu (`/mj`) pilote la même image sur `/` et `/ecran` (le même écran), avec un serveur et une base Redis en ligne.

## À lire avant de coder

| Quoi | Où |
|---|---|
| Ordre de la soirée et règles | [`DEROULE.md`](DEROULE.md) |
| Direction artistique (elle fait foi pour le visuel) | [`DESIGN.md`](DESIGN.md) |
| Usage et mise en ligne | [`README.md`](README.md) |

Les téléphones des joueurs (`/players`) ne servent qu'à découvrir sa carte. Le vote reste sur papier.

## Commandes

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

## Où changer quoi

| Besoin | Fichier |
|---|---|
| Étapes, plans et textes projetés | `lib/soiree/deroule.ts` |
| Slides d'explication des règles et des rôles | `lib/soiree/explications.ts`, dessins dans `design/scenes/regles.py` |
| Quel son à quel moment | `lib/soiree/musique.ts` |
| Les ambiances MP3 | `scripts/ambiances.py`, puis `public/musique/` |
| Quêtes | `lib/game/quetes.ts` et `lib/game/maison/quetes.ts` (Jossua) |
| La page et la barre du présentateur | `app/clavier/page.tsx` |
| L'image projetée, commune à `/clavier` et `/ecran` | `components/Bande.tsx` |
| L'espace des maîtres du jeu | `app/mj/`, `components/Regie.tsx`, `components/regie/` |
| Le téléphone des joueurs et la salle d'attente projetée | `components/Telephone.tsx`, `components/Salle.tsx`, `lib/game/sieges.ts`, `public/qr-players.svg` |
| Rôles proposés, Maire, Lisa, pires ennemis | `lib/game/contenu.ts`, `lib/game/statuts.ts` |
| Actions de la partie, et ce que l'écran a le droit de voir | `lib/game/partie.ts`, `lib/game/vues.ts` |
| Textes à dire à chaque étape | `lib/soiree/conduite.ts` |
| Le gros bouton de `/mj`, toujours l'action attendue | `prochaine()` et `attendUnDepart()` dans `components/regie/OngletSoiree.tsx` |
| Ce qu'une mort entraîne (amoureux, victoire, Maire) | `lib/game/consequences.ts` |
| La quête des morts et le retour d'un mort | `lib/game/retour.ts` |
| Qui appeler la nuit, dans quel ordre | `lib/game/nuit.ts` |
| La carte d'un mort et le résultat d'une quête au mur | `components/Revelation.tsx` |
| Le sacre du Maire, le retour d'un mort, le Chad et la fin de partie au mur | `components/Annonces.tsx` |
| La vidéo du quiz, rapatriée sur le projecteur et jouée depuis `/mj` | `components/film.ts`, `components/Projection.tsx`, copie en ligne : `lib/server/film.ts`, `app/api/video/` |
| Ombres des joueurs | `components/Village.tsx`, `design/ombres.json` |
| Scènes animées | `design/scenes/` (redessinées par `generer.py`, celles des quêtes par `quetes.py`) |
| Styles | `app/globals.css`, couleurs et polices dans `design/tokens.css` |

## Règles d'or

1. **Le repo est public** : ni nom ni photo des participants, ni solution d'énigme, ni question des quêtes, ni clé. Elles s'écrivent dans `/mj`, sous la quête du jour.
2. **Ne pas renommer, déplacer ni supprimer les fichiers de `design/scenes/`** : la page de préparation
   de la soirée les affiche directement depuis `main`.
3. **Peu de texte à l'écran** : aucune phrase pendant une quête, trois lignes pour les règles de la soirée, aucune durée proposée comme obligatoire.
4. **Le présentateur a le dernier mot** : il élimine, fait revenir et saute une étape à la main.
   Aucun pouvoir de rôle n'est codé : `/mj` garde des repères, et applique ce qu'une mort entraîne.
   Le seul rôle qui part vers `/ecran` est la carte d'un mort, quand les maîtres du jeu la révèlent.
   `/players` ne reçoit que la carte de son joueur, après son appel.
5. Ce qui est dans `lib/` reste sans réseau et testé.
6. **Aucune musique sous droits dans le repo** : seules les ambiances fabriquées par `scripts/ambiances.py`.
7. **Le code de `/mj`** est la variable `CODE_SOIREE` de Vercel. Il ne va jamais dans le repo, ni en clair ni en empreinte.
   L'ancienne `CODE_MJ` ne sert plus.

## Pas branché

`lib/game/maison/` contient les règles maison de Jossua (ennemis, retours, votants), testées mais
sans écran. Le site n'en utilise que les quêtes.

## Pas encore décidé

Les 3 rôles spéciaux et les règles bonus des fantômes. Ne pas les figer sans un choix de Gary.

## Git

- `git pull` avant de commencer : on travaille à plusieurs (Gary, Jossua, des agents).
- Jamais de push forcé.
- Pousser sur `main` publie le site : https://wolf-delta-ten.vercel.app
- Avant de pousser sur `main` : `npm test && npm run typecheck && npm run build`.
