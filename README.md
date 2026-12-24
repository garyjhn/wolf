# Loup-Garou

Le site à projeter pendant la soirée : scènes animées, règles, chrono des quêtes, musique et village des ombres.

**En ligne : https://wolf-delta-ten.vercel.app**

Le déroulé et les règles sont dans [`DEROULE.md`](DEROULE.md).

## Le soir même, au clavier

Sans espace maître du jeu, sur un seul ordinateur : https://wolf-delta-ten.vercel.app/clavier

1. Brancher l'ordinateur au projecteur et à l'enceinte, ouvrir cette adresse dans Chrome.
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
- **Musiques** : des ambiances jouent toutes seules (feu, forêt, tambours, tension, aube). Le bouton **Musiques**
  permet de déposer un MP3 à soi pour chaque moment. Il reste dans le navigateur de cet ordinateur.

## L'espace des maîtres du jeu

Une autre façon de mener la soirée, avec les mêmes images, pilotée depuis un ordinateur ou un téléphone.

| Adresse | Contenu |
|---|---|
| `/` ou `/ecran` | L'image à projeter. C'est `/mj` qui la fait avancer |
| `/clavier` | La présentation au clavier, décrite plus haut. Autonome, sans base ni code |
| `/mj` | Le déroulé, qui est qui, les joueurs, les rôles, les quêtes, le Maire, Lisa, les pires ennemis |
| `/players` | Le téléphone d'un joueur : il choisit son prénom, puis découvre sa carte quand l'écran l'appelle |

Sur un téléphone, le bouton suivant reste en bas sous le pouce. Deux maîtres du jeu peuvent piloter en même
temps : un même « Suivant » touché par les deux n'avance qu'une fois.

`/clavier` ne suit pas `/mj` : choisir l'un ou l'autre pour la soirée.
`/ecran` ne reçoit jamais les rôles. Sur un ordinateur, la partie est gardée dans `.partie.json`.

### Découvrir les cartes sur les téléphones

1. Dans `/mj`, enregistrer les joueurs puis distribuer les rôles.
2. Étape **Les cartes** : l'écran montre un QR code. Chacun touche son prénom puis « Je suis prêt ».
3. Étape **Je suis villageois** : un bouton « Appeler … » par joueur. Sa carte s'ouvre sur son téléphone à cet instant.
4. Ensuite la carte reste dans le téléphone (la maintenir pour la voir). Un rôle gagné ou un retour s'y met à jour tout seul.

Erreur de prénom : **Libérer** dans `/mj`. Une fois l'appel commencé, un prénom ne se prend plus sans ce bouton.
Le QR code (`public/qr-players.svg`) pointe vers l'adresse en ligne : à refaire si elle change.

En ligne, l'écran et `/mj` ont besoin d'un Redis Upstash relié au projet (onglet Storage de Vercel).

**Le code de `/mj`** est la variable `CODE_SOIREE` dans Vercel, puis un nouveau déploiement. Sans elle, quiconque
tape `/mj` voit les rôles et mène la partie. Le code ne va jamais dans le repo. Après 10 essais ratés depuis
la même connexion, il faut attendre 10 minutes : les appareils déjà entrés ne sont pas touchés.

## Développer

```bash
npm install
npm run dev        # http://localhost:3000, sans aucun compte ni clé
npm test
npm run typecheck
npm run build
```

## Mettre en ligne

**Pousser sur `main` publie le site.** Le repo est relié au projet `wolf` du compte Vercel de Gary,
avec la base Redis (Upstash).

Ne jamais ajouter au repo une musique sous droits : il est public.
Les ambiances de `public/musique/` sont fabriquées par `python3 scripts/ambiances.py`.

## L'ancienne version avec vote sur téléphone

Une application où les joueurs votaient aussi sur leur téléphone a été construite puis mise de côté.
Elle reste dans l'historique :

```bash
git switch -c app-complete 24f1ddf
```
