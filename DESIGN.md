---
name: Loup-Garou
description: Le village autour du feu, la forêt noire derrière, et un mensonge dans chaque poche.
colors:
  primary: "#f0a052"
  nuit: "#060a13"
  cabane: "#0e1a2b"
  lune: "#1b3145"
  brume: "#9db4cf"
  creme: "#f3e5c5"
  encre: "#17120e"
  feu: "#f0a052"
  feu-vif: "#f7b36e"
  braise: "#d2602a"
  loup: "#c5222d"
  sang: "#6f1107"
  foret: "#12241f"
  parchemin: "#d8c7a0"
typography:
  display:
    fontFamily: "Stint Ultra Condensed, Bodoni 72 Smallcaps, serif"
    fontSize: "10rem"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Stint Ultra Condensed, Bodoni 72 Smallcaps, serif"
    fontSize: "3.25rem"
    fontWeight: 400
    lineHeight: 0.95
  name:
    fontFamily: "Stint Ultra Condensed, Bodoni 72 Smallcaps, serif"
    fontSize: "1.7rem"
    fontWeight: 400
    lineHeight: 1.1
  engraved:
    fontFamily: "Old Standard TT, Bodoni 72, serif"
    fontSize: "1.1rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.14em"
  body:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.4
  word:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "17rem"
    fontWeight: 300
    lineHeight: 1
rounded:
  sm: "4px"
  card: "10px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "22px"
  lg: "40px"
  xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.feu}"
    textColor: "{colors.encre}"
    rounded: "{rounded.sm}"
    height: "56px"
    padding: "0 26px"
  button-primary-hover:
    backgroundColor: "{colors.feu-vif}"
  button-secondary:
    textColor: "{colors.creme}"
    rounded: "{rounded.sm}"
    height: "56px"
  vote-name:
    backgroundColor: "{colors.lune}"
    textColor: "{colors.creme}"
    typography: "{typography.name}"
    rounded: "{rounded.sm}"
    height: "52px"
  vote-name-selected:
    backgroundColor: "{colors.creme}"
    textColor: "{colors.encre}"
  card-back:
    backgroundColor: "{colors.cabane}"
    textColor: "{colors.creme}"
    rounded: "{rounded.card}"
  card-wolf:
    backgroundColor: "{colors.loup}"
    rounded: "{rounded.card}"
  card-villager:
    backgroundColor: "{colors.creme}"
    textColor: "{colors.encre}"
    rounded: "{rounded.card}"
  phase-current:
    backgroundColor: "{colors.feu}"
    textColor: "{colors.encre}"
    rounded: "{rounded.sm}"
---

# Design System: Loup-Garou

Planche vivante : ouvrir [`design/planche.html`](design/planche.html) dans un navigateur. Les boutons en haut changent la lumière du village. Les variables CSS sont dans [`design/tokens.css`](design/tokens.css).

Les images de référence sont dans [`design/inspiration.md`](design/inspiration.md).

![Le village pendant l'assemblée](design/images/assemblee.jpg)

## Overview

**Creative North Star: « Le feu au milieu, la forêt derrière »**

L'écran projeté est un village de treize cabanes en arc de cercle, une par joueur. Le salon ferme le cercle : les gens assis sur le canapé sont de l'autre côté du feu. Une fenêtre allumée, c'est un vivant. Une cabane bleue et éteinte, c'est un fantôme. On lit l'état de la partie sans lire un mot.

L'émission de CANAL+ tient sur un contraste : un monde bleu-noir, presque éteint, percé par un orange de feu très chaud. Tout le reste est rare, donc fort : le rouge du secret, l'écran noir avec deux mots, le parchemin des règles. On garde cette économie.

L'app a trois modes, synchronisés en direct. Quand l'admin change de phase, la présentation et les téléphones suivent aussitôt.

| Mode | Distance | Rôle | Densité |
|---|---|---|---|
| Présentation (projecteur du salon) | 3 à 5 m | Plonger la pièce dans l'ambiance, expliquer les règles, montrer le timer | Une idée par écran |
| Utilisateur (téléphone du joueur) | 30 cm, caché | Un secret ou un geste | Une seule action par écran |
| Admin (régie du présentateur) | 50 cm, dans le noir | Savoir où on en est, déclencher la suite | Tout visible sans défiler |

**Key Characteristics:**
- Nuit bleu-noir et feu orange, jamais un gris neutre.
- L'ogive des cabanes comme forme signature.
- Lettres hautes et étroites, comme gravées au-dessus d'une porte.
- La lumière raconte la phase : on change l'éclairage, pas la mise en page.
- Des silences : un écran noir et un seul mot valent mieux qu'une animation.

### Ce qu'on a vu à l'écran

Relevé sur l'affiche et la bande-annonce de la saison 1, l'épisode 1 de la saison 3 et la vidéo d'ambiance officielle. La colonne de droite dit quoi en faire.

| Dans l'émission | Dans l'app |
|---|---|
| Cabanes en ogive, disposées en rayons autour d'un foyer, filmées au drone | Le village projeté, une cabane par joueur |
| Nuit bleue, façades éclairées par le dessous, braises | Fond `nuit`, façades cuivre, halo du foyer |
| Arche d'entrée en bois avec lanterne et panneau gravé | Écran d'accueil : on entre par l'arche |
| Affiche S1 cadrée comme une caméra de surveillance : coins blancs, point REC | Réservé à la régie, qui est « derrière les écrans » |
| Bande-annonce : un mot par carton, Futura fin, blanc sur noir puis noir sur blanc | Annonce des morts et des votes, mot par mot |
| « JOUR 1 » minuscule au centre d'un écran noir, avec un filet orné | Transition entre deux tours |
| Noms des joueurs en didone très étroite, reliés par une flèche tracée à la main | Nom du rôle à côté de la carte retournée |
| Cartes carrées, aplat de couleur, motif noir façon linogravure, sur un socle métallique | Carte de rôle carrée, à maintenir pour voir |
| Confessionnal en bois rouge sombre, une bougie | Coin confidences : une tablette à part, fond `sang` |
| Règles racontées en images de conte, sur parchemin, avec rinceaux de roses | Écran des quêtes, `parchemin` |
| Joueurs habillés dans une seule gamme par saison (bleus en S1, verts en S3) | Dress code possible : tous en bleu et denim |
| Voix off qui commente avec humour des images très sérieuses | L'image reste grave, le texte peut être drôle |

## Colors

Un froid presque noir, une seule source de chaleur, et du rouge au compte-gouttes.

### Primary
- **Feu** (`feu`, alias `primary`) : l'action et la vie. Bouton principal, phase en cours, fenêtres. Texte `encre` dessus (8,7:1).
- **Braise** (`braise`) : base des flammes et halo au sol. Jamais en petit texte.

### Secondary
- **Loup** (`loup`) : la face de la carte loup et la victoire des loups. Rien d'autre.
- **Sang** (`sang`) : fond du coin confidences, sur une tablette à part, jamais sur le téléphone d'un joueur. Texte `creme` dessus (9,6:1).

### Tertiary
- **Forêt** (`foret`) : le jour, le réveil, les quêtes en extérieur.
- **Parchemin** (`parchemin`) : les règles et les quêtes. Texte `encre` dessus (11,2:1).

### Neutral
- **Nuit** (`nuit`) : le fond de tout.
- **Cabane** (`cabane`) : surfaces posées sur la nuit, dos des cartes.
- **Lune** (`lune`) : contrôles au repos et traits fins.
- **Brume** (`brume`) : texte secondaire (9,3:1 sur `nuit`) et tout ce qui touche aux fantômes.
- **Crème** (`creme`) : texte principal (15,9:1 sur `nuit`) et cartes du village.
- **Encre** (`encre`) : texte sur fond clair. Un noir chaud, jamais `#000` pour du texte.

### La lumière par phase

Une phase change les variables du ciel, des arbres, du sol et des façades, avec une transition lente. Les valeurs sont dans `design/tokens.css`, sous `[data-phase]`.

| Phase | Lumière | Le projecteur montre |
|---|---|---|
| Ouverture | Noir, puis l'arche s'allume | Le titre, puis le village |
| Moment libre | Crépuscule mauve à l'horizon, fenêtres allumées | Le village, tout le monde chez soi |
| Conseil des loups | Tout s'éteint, sauf un reste de braise | Treize cabanes identiques et noires |
| Réveil | Aube pâle, forêt verte, feu mort | Écran noir, le mot, puis le village |
| Quête 1, les objets | Parchemin | La règle, puis la grille de 12 objets et le timer |
| Quête 2, les scellés | Nuit, une lanterne sur le coffre | La règle, puis le coffre et le timer |
| Assemblée | Nuit, grand feu | Le village, une fenêtre clignote quand un vote arrive |
| Victoire du village | Lever de soleil, toutes les fenêtres | « Le village a gagné » |
| Victoire des loups | Le feu s'éteint, fond `loup` | « Les loups ont gagné » |

### Named Rules
**The Wolf Red Rule.** Le rouge vif veut dire loup. Un bouton de suppression, une erreur ou un badge rouge feraient accuser quelqu'un.

**The Neighbour Rule.** Vu à deux mètres, le téléphone d'un loup et celui d'un villageois sont identiques. Même fond, même luminosité, mêmes boutons, même son : aucun. Seule la carte change, et seulement tant que le doigt appuie.

## Typography

**Display Font:** Stint Ultra Condensed (repli Bodoni 72 Smallcaps)
**Body Font:** Jost (repli Futura)
**Label Font:** Old Standard TT gras, très espacé

Les trois sont sur Google Fonts, à charger avec `next/font/google`. Stint Ultra Condensed est la plus proche des noms incrustés dans l'émission. Jost descend du Futura des cartons de la bande-annonce. Old Standard TT reprend le petit « JOUR 1 » gravé.

### Hierarchy
- **Display** (400, 10rem sur une image de 1920, soit 8,4 % de la largeur) : le titre de la phase au projecteur, en capitales. Un seul par écran.
- **Headline** (400, 52px) : titre d'un écran de téléphone, en capitales. 34px dans la régie.
- **Name** (400, 27px) : prénoms, partout. En casse normale, jamais tronqués. Deux Sacha : écrire « Sacha D. » et « Sacha H. ».
- **Engraved** (700, 18px, espacement 0,14em) : « Jour 2 », « Nuit 2 ». Rien d'autre.
- **Body** (400, 17px) : consignes, en une phrase. 600 pour les boutons, 18px.
- **Timer** (400, 34 % de la hauteur de l'écran) : les chiffres d'une quête, dans la police Display.
- **Word** (300, 17rem sur une image de 1920, soit 14 % de la largeur) : le mot seul sur écran noir.

Au projecteur, aucun texte sous 28px sur une image de 1920 de large.

### Named Rules
**The One Word Rule.** Une annonce importante passe mot par mot, chaque mot seul au centre, en coupe franche : `CETTE NUIT` / `LE VILLAGE` / `A PERDU` / `EYTAN`. Alterner fond `nuit` et fond `creme` sur le mot qui compte.

## Layout

- **Projecteur** : 16:9 plein écran, sans curseur ni défilement. Titre en haut au centre, village en bas, 4 % de marge partout. Le centre du feu est vide de texte.
- **Téléphone** : une colonne, marges de 22px égales à gauche et à droite. Titre en haut, contenu au milieu, bouton en bas sous le pouce. Respecter `env(safe-area-inset-bottom)`.
- **Liste des votes** : deux colonnes, écart de 6px, pour que 12 prénoms tiennent sans défiler sur 390 × 844.
- **Régie** : trois colonnes alignées en haut (phases, joueurs, son et action). Sous 1000px, une seule colonne, l'action suivante d'abord.
- Espacement : 6 / 12 / 22 / 40 / 64. Serré dans un groupe, large entre deux groupes.

## Elevation & Depth

La profondeur vient de la lumière, pas des cadres. Trois plans suffisent : forêt lointaine, forêt proche, village. Plus c'est loin, plus c'est bleu et clair.

### Shadow Vocabulary
- **Carte posée** (`box-shadow: 0 18px 30px #0009`) : la carte de rôle, seul objet qui a une ombre.
- **Foyer** (dégradé radial `feu` vers `braise` vers transparent) : au sol autour du feu, uniquement au projecteur.

Un grain léger (`feTurbulence`, opacité 0,16, mode `overlay`) est permis sur le projecteur. Pas sur les téléphones : il coûte de la batterie et gêne la lecture.

## Shapes

- **L'ogive** est la forme signature : cabanes, arche d'accueil, portes. Elle sert d'illustration, jamais de cadre pour du texte.
- **Le carré** est réservé aux cartes, avec un bord noir épais (5 % du côté) et un angle de 10px.
- **Les contrôles** ont un angle de 4px, comme une planche coupée. Pas de pilules.
- **La flèche à la main** : trait crème de 4px, bouts ronds, un seul arc. Elle relie un nom à une carte, rien d'autre.
- **Le trait linogravure** : bords légèrement mangés avec `feDisplacementMap` (échelle 1,4 à 3,2), sur les cartes et l'emblème seulement.

L'emblème est un cercle de treize cabanes autour d'un feu (`#cercle` dans la planche). Il est au dos de toutes les cartes et sert d'icône à l'app.

## Components

### Le village
Le composant principal. Une cabane par joueur vivant ou mort, dans l'ordre des places, jamais dans l'ordre des rôles.
- **Vivant** : façade cuivre, fenêtre jaune, prénom crème.
- **Fantôme** : façade bleue, fenêtre noire, prénom `brume`.
- **A voté** : la fenêtre clignote une fois. Ne jamais montrer pour qui.
- **Désigné** : les autres fenêtres s'éteignent une à une, la sienne reste seule.

### La carte de rôle
Secrète par défaut. Le dos est identique pour tous.
- **Repos** : dos bleu, emblème crème, bouton « Maintenir pour voir ».
- **Maintenu** : la carte pivote en 700ms, le nom du rôle apparaît avec la flèche.
- **Relâché, onglet quitté ou écran verrouillé** : retour immédiat au dos (`pointerup`, `pointercancel`, `blur`, `visibilitychange`).
- **Faces** : loup noir sur `loup`. Villageois `encre` sur `creme`. Rôles spéciaux, pas encore choisis : un aplat franc et un motif noir, sans rouge.
- Le téléphone ne reçoit que son propre rôle. Un rôle caché en CSS est un rôle visible.

### Boutons
- **Principal** : fond `feu`, 56px de haut, pleine largeur sur téléphone. Un verbe et son objet : « Voter contre Eytan », « Réveiller le village ».
- **Secondaire** : trait `brume` de 1px, fond transparent.
- **Survol** : fond `feu-vif`. **Appui** : descend de 1px, échelle 0,985, en 120ms. **Focus** : contour `feu` de 2px, décalé de 3px.
- **Envoi** : le libellé devient « Vote envoyé ». **Échec** : « Pas de réseau. Réessaie. », sans rouge.

### Le vote
- Prénoms sur `lune` à 50 %, 52px de haut. Le choix passe en `creme` avec texte `encre`.
- Rien n'est présélectionné. Le bouton reste inactif et dit « Choisis un prénom ».
- On peut changer d'avis jusqu'à ce que le présentateur ferme le vote.

### L'écran des règles
En mode présentation, avant chaque phase nouvelle et chaque quête.
- Fond `parchemin`, texte `encre`, titre en Display.
- Trois lignes au maximum, une action par ligne, 48px au minimum sur une image de 1920.
- Le présentateur explique à l'oral : l'écran donne les mots clés, pas le discours.

### Le timer
En grand sur la présentation, pendant les quêtes seulement.
- **Forme** : minutes et secondes en Stint Ultra Condensed, sans deux-points, entre deux filets ornés, comme dans l'émission. Chaque chiffre a une largeur fixe pour que rien ne tremble.
- **Départ** : l'admin choisit la durée et lance. Aucune durée par défaut, aucun lancement automatique.
- **En pause** : les chiffres passent à 50 % d'opacité et « En pause » s'affiche dessous.
- **Dix dernières secondes** : l'écran s'inverse à chaque seconde, `encre` sur `parchemin` puis `parchemin` sur `encre`. Pas de rouge.
- **Sur fond `nuit`** (quête du coffre) : chiffres `creme`, inversion vers `creme`.
- **Zéro** : « C'est fini », en coupe franche. Le timer ne change jamais de phase tout seul.
- **Admin** : le même timer en 34px, avec « Lancer », « Mettre en pause » et « Ajouter 30 secondes ».
- **Synchronisation** : enregistrer l'heure de fin en base et calculer le reste sur chaque écran. Ne pas envoyer un message par seconde.
- **Avec `prefers-reduced-motion`** : pas d'inversion, le texte « Dernières secondes » suffit.

### Le carton noir
Fond `nuit`, tout s'arrête. Il sert à ouvrir un tour (« Jour 2 » et son filet), à annoncer un mort et à donner son camp. Le présentateur le fait avancer, jamais une minuterie.

### L'écran fantôme
Le téléphone passe en bleu, du noir vers la brume. Titre « Tu es un fantôme », sa cabane éteinte, et un seul bouton : « Lever la main », pour « Rappelle ton ex ».

### La régie
- L'action suivante est le seul bouton plein.
- Les rôles sont masqués par défaut et s'affichent au maintien, comme pour les joueurs.
- Coins de caméra blancs et point REC autorisés ici, autour du retour projecteur.
- Le timer n'existe que pour les quêtes. Ailleurs, le présentateur décide du rythme.

## Motion

Le mouvement est lent dans le village et brutal dans les annonces.

| Moment | Mouvement | Durée |
|---|---|---|
| Changer de phase | La lumière glisse, rien ne bouge de place | 2400ms, `cubic-bezier(.65,0,.35,1)` |
| Le village s'endort | Les fenêtres s'éteignent une à une, de gauche à droite | 180ms d'écart |
| Annonce mot par mot | Coupe franche, aucun fondu | au clic du présentateur |
| Retourner la carte | Rotation sur l'axe vertical | 700ms, `cubic-bezier(.22,1,.36,1)` |
| Le feu | Flammes en 5 images, saccadées comme un dessin animé | 0,7 à 1,3 s en boucle |
| Appuyer | 1px et échelle 0,985 | 120ms |

L'extinction des fenêtres est le grand moment de la soirée : ne rien ajouter qui lui fasse concurrence. Avec `prefers-reduced-motion`, tout devient instantané et le feu reste fixe.

## Sound

La bande originale officielle de Leonardo Dessi a un morceau par phase. Le son sort de la page de présentation, reliée à l'enceinte du salon. Les téléphones sont muets et ne vibrent pas : une vibration au mauvais moment dénonce un loup.

| Phase | Morceau | Vidéo YouTube |
|---|---|---|
| Ouverture | Générique Loups Garous | `QGU4jW4GYTU` |
| Moment libre | Une heure d'ambiance CANAL+ (feu, village, piano) | `81LqDUor82Y` |
| Le village s'endort | Le village s'endort | `LBk5QPr1ins` |
| Conseil des loups | Réveil des loups | `CVu0L-WEnNQ` |
| Rôle spécial, voyante | La voyante | `dLQ6emUE37U` |
| Rôle spécial, guérisseuse | La sorcière | `2XGLx_a0YhI` |
| Réveil | Le village se réveille | `RHz3A3xRxFs` |
| Quête | Entre chien et loup | `BqLI-WY-GnQ` |
| Débat | Temps calme | `IPfxRL-H9TI` |
| Vote | Ils votent | `zW76jChi4Oo` |
| Mort d'un joueur | Générique piano | `GCOA2WiSDTg` |
| Victoire | Un jour meilleur | `jC15f0vl7Xw` |

L'attribution suit les titres des morceaux. À ajuster à l'oreille avant le début.

- **Lecture** : lecteur YouTube embarqué (IFrame Player API), un seul lecteur, `loadVideoById` à chaque phase. Il reste visible, 200 × 200px minimum, dans un coin du projecteur ou sur l'écran de la régie.
- **Démarrage** : les navigateurs bloquent le son sans geste. Le bouton « Lancer la soirée » débloque l'audio.
- **Transition** : baisser le volume avec `setVolume` avant de changer de morceau. Couper net avant un carton noir : le silence annonce la mort.
- **Boucle** : les morceaux sont courts. Relancer à l'événement `ENDED` tant que la phase dure.
- **Pendant une quête** : la musique baisse à 40 % dans les dix dernières secondes du timer.
- **Secours** : une publicité peut surgir au pire moment. L'admin a un bouton « Couper le son » pour passer la musique depuis son téléphone. Garder l'[album sur Deezer](https://www.deezer.com/fr/album/864748022) ouvert sur un autre appareil.
- Aucun fichier audio dans le repo.

## Voice

- La régie et les consignes sont sobres : « Mets-toi à l'écart. », « Ferme les yeux. »
- Le projecteur parle comme un conteur : « Le village s'endort. »
- L'humour est permis dans les morts et les quêtes, jamais dans un bouton.
- Tutoiement partout. Une phrase par écran.
- Ne jamais écrire « erreur » à un joueur pendant la nuit : son voisin lirait son visage.

## Do's and Don'ts

### Do:
- **Do** tester le projecteur dans le noir : le village doit rester lisible sur `nuit`, même avec un projecteur fatigué.
- **Do** dessiner toutes les cabanes pareil pendant le conseil des loups.
- **Do** garder `feu` pour une seule action par écran.
- **Do** baisser la luminosité générale des téléphones la nuit : fond `nuit`, pas de grand aplat clair.
- **Do** garder les cibles tactiles à 52px, avec un minimum de 44px.
- **Do** aligner les bords gauche et droit de tous les blocs d'un écran.

### Don't:
- **Don't** utiliser le violet des premiers blocs Notion comme fond : la nuit de l'émission est bleue.
- **Don't** mettre du rouge ailleurs que sur les loups et les confidences.
- **Don't** reprendre le logo de l'émission, ses cartes, ses photos ou celles du jeu de société. L'emblème, le loup et les cabanes de la planche sont des dessins originaux.
- **Don't** faire apparaître des éléments au défilement, ni animer une liste ligne par ligne.
- **Don't** ajouter une légende sous une image ou un petit surtitre au-dessus d'un titre.
- **Don't** poser des emoji, du verre dépoli, des néons ou une police « horreur » dégoulinante.
- **Don't** afficher de timer hors des quêtes, ni choisir une durée à la place du présentateur.

## Sources

- [Bande-annonce de la saison 1, CANAL+](https://www.youtube.com/watch?v=hKOLBapT8b8)
- [Épisode 1 de la saison 3 en intégralité, CANAL+](https://www.youtube.com/watch?v=39qAgFUEvBg)
- [Une heure d'images et de sons d'ambiance, CANAL+](https://www.youtube.com/watch?v=81LqDUor82Y)
- [Bande originale, Leonardo Dessi](https://music.youtube.com/playlist?list=OLAK5uy_kcsBdiNHFDHnFh9c9I4ZTY1_3fm8My5Yk)

Les couleurs ont été échantillonnées sur des captures de ces vidéos puis ajustées pour le contraste. Les polices sont des équivalents libres, choisis en comparant avec les images.
