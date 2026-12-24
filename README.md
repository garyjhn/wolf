# Loup-Garou

Le site à projeter pendant la soirée : scènes animées, règles, chrono des quêtes, musique et village des ombres.

**En ligne : https://wolf-livid.vercel.app**

Le déroulé et les règles sont dans [`DEROULE.md`](DEROULE.md).

## Le soir même

1. Brancher l'ordinateur au projecteur et à l'enceinte, ouvrir le site dans Chrome.
2. Cliquer sur **Lancer la soirée** (plein écran et son).
3. Bouton **Joueurs** : un prénom par ligne. Ils restent dans le navigateur, jamais dans le repo.
4. Avancer avec les flèches ou une télécommande de présentation.

| Touche | Action |
|---|---|
| → ou Page suivante | Plan suivant |
| ← ou Page précédente | Revenir |
| `v` | Montrer le village (ombres et prénoms) |
| `p` | Mettre le chrono en pause ou le reprendre |
| `m` | Couper ou remettre le son |
| `Échap` | Fermer |

- **Éliminer** : sur le village, toucher l'ombre, puis choisir « Du village » ou « Loup-garou ». La retoucher fait revenir le joueur.
- **Quête** : la changer dans la liste de la barre, puis **Chrono** pour choisir la durée.
- **Fin** : annoncer le camp gagnant ou recommencer.
- La barre du bas s'efface toute seule. Bouger la souris la ramène.
- L'avancement est gardé par le navigateur : recharger la page ne perd rien.
- La vidéo YouTube reste visible dans un coin (conditions de YouTube). Une publicité peut passer : tester le son avant.

## Développer

```bash
npm install
npm run dev        # http://localhost:3000, sans aucun compte ni clé
npm test
npm run typecheck
npm run build
```

## Mettre en ligne

Le projet Vercel `wolf` est sur le compte de Gary. Le repo n'y est pas relié : **pousser sur `main` ne publie rien**.

```bash
npx vercel link            # choisir le projet wolf
npx vercel deploy --prod
```

Pour publier automatiquement à chaque push : connecter GitHub au compte Vercel
(Account Settings > Authentication), puis relier le repo dans les réglages du projet.

## La version avec téléphones

Une application à trois écrans (régie, joueurs, projecteur, avec une base Redis) a été construite puis mise de côté.
Elle reste dans l'historique :

```bash
git switch -c app-complete 24f1ddf
```
