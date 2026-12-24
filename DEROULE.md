# Le déroulé de la soirée

Les cartes se découvrent sur les téléphones, le vote se fait sur papier. Les maîtres du jeu pilotent tout depuis `/mj`.

## Avant le jour 1

| | Moment | Ce qui se passe |
|---|---|---|
| 1 | **Arrivée** | Tout le monde s'installe autour du canapé. |
| 2 | **Les règles** | Un dessin par idée : le but, la journée, les quêtes, chaque rôle, les morts. Le présentateur commente. `/mj` peut les remontrer à tout moment. |
| 3 | **Les cartes** | Chacun scanne le QR code projeté (`/players`), touche son prénom puis « Je suis prêt ». Son ombre ouvre les yeux au mur. |
| 4 | **« Je suis villageois »** | `/mj` appelle les joueurs un par un. Le joueur se lève, sa carte s'ouvre sur son téléphone (il la maintient pour la voir), puis il dit la phrase, même les loups. |

## Chaque jour

```mermaid
flowchart LR
  Q[Quête] --> G[Gagnée ou perdue] --> A[Assemblée] --> L[Qui ne vote pas] --> D[Débat] --> V[Vote sur papier] --> N[Nuit des loups] --> R[Réveil] --> Q
```

Chaque case est un appui sur le gros bouton de `/mj`. À la fin d'une quête, `/mj` demande si elle est gagnée ou perdue, puis propose de donner le rôle gagné.

**Jour 1 : pas d'assemblée.** Quête, élection du Maire, puis nuit. Le deuxième du vote devient Lisa, en secret à l'écran. Les loups découvrent leur meute pendant cette première nuit.

**Ordre des appels la nuit :** Cupidon, les amoureux et les pires ennemis (première nuit seulement), puis la Voyante, les loups et la Sorcière. `/mj` n'affiche que les rôles en jeu dont le joueur est en vie.

## Règles

- 13 joueurs, dont 3 loups.
- Le village gagne quand tous les loups sont éliminés.
- Les loups gagnent à égalité numérique avec le village.
- Si un amoureux meurt, l'autre meurt aussi, sauf s'il est immortel. Un loup et un villageois amoureux gagnent s'ils restent seuls.
- Si le Maire meurt, il désigne son successeur.
- Un pire ennemi qui fait éliminer l'autre à l'assemblée est le Chad : ni les loups ni l'assemblée ne peuvent l'éliminer pendant 2 tours. Après la carte du mort, `/mj` propose de l'annoncer au mur.
- La carte de chaque éliminé est révélée à l'écran quand le maître du jeu le décide.
- Les morts dorment pendant le conseil des loups, s'expriment en mourant et jouent dans les quêtes.
- Aucune durée imposée : le présentateur lance le chrono quand il veut.

## Combien de jours ?

Avec une élimination par vote et une par nuit, sans pouvoir spécial ni égalité :

| Votes qui ratent un loup | Fin de partie |
|---|---|
| 0 | Le village gagne au jour 4 |
| 1 | Le village gagne au jour 5 |
| 2 | Le village gagne au jour 6 |
| 3 | Les loups gagnent la nuit qui suit |

Il faut donc prévoir **6 quêtes au maximum**.

## Les quêtes

Une quête réussie fait gagner un rôle au village, puis une personne est choisie pour l'avoir.

**La vidéo du quiz** arrive seule sur l'écran projeté pendant la quête, depuis une copie gardée deux jours dans la base du site. En secours, on la choisit sur l'ordinateur (`/ecran`, « Musiques et vidéo »). Jamais dans le repo : elle montre les invités. À la quête, `/mj` propose « Lancer la vidéo » : elle démarre seule au mur. Si l’écran a été rechargé sans qu’on l’ait touché depuis, le navigateur refuse le son : un appui sur l’écran le rend.
Le présentateur choisit chaque jour parmi 8 quêtes : les Djamal (jour 1 ou 2), les pyramides de Kellogg's (classement par taille),
le mot mystère (en troisième), Mime ton bail, Guette guette, Ton gros crâne là, les tableaux et les paniers.

## La quête des morts (choix de Jossua)

Une seule fois, après l'annonce des morts de la nuit 3 et avant la quête du jour 4, si la partie n'est pas finie. Seuls les morts jouent.

- Le gagnant revient en vie avec une carte tirée en secret parmi celles de tous les morts. À égalité, c'est le premier mort de la partie.
- Un ancien loup peut gagner, mais ne revient pas : il choisit un autre mort, qui n'a jamais été loup.
- La nuit suivante, « le revenant » est réveillé en premier, quelle que soit sa carte, pour la découvrir. Son rôle est ensuite appelé à sa place.
- Dès ce retour, on appelle aussi chaque nuit la Voyante et la Sorcière mortes, pour faire semblant. `/mj` dit si l'appel est vrai ou faux.
- Une Sorcière qui revient a deux potions neuves. Un Cupidon ne rejoue que si le premier couple est mort.
- Il perd ses anciens liens : amoureux, pire ennemi, Maire, Lisa. S'il remeurt, sa nouvelle carte est annoncée, sans s'ajouter au tirage.

## Pas encore décidé

- Les 3 rôles spéciaux.
- Les règles bonus des fantômes.
