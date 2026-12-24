---
name: Loup-Garou
description: Treize ombres noires aux yeux brillants, sur un fond rouge. Certaines mentent.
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
  ombre: "#030203"
  oeil: "#f6efe6"
  iris: "#c4574f"
  rouge: "#7c090c"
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
  button-on-red:
    backgroundColor: "{colors.creme}"
    textColor: "{colors.encre}"
    rounded: "{rounded.sm}"
    height: "56px"
  button-secondary:
    textColor: "{colors.creme}"
    rounded: "{rounded.sm}"
    height: "56px"
  vote-tile:
    backgroundColor: "{colors.rouge}"
    textColor: "{colors.creme}"
    typography: "{typography.name}"
    rounded: "{rounded.sm}"
  vote-tile-selected:
    backgroundColor: "{colors.loup}"
    textColor: "{colors.oeil}"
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

![Les treize ombres à l'ouverture](design/images/ouverture.jpg)

## Overview

**Creative North Star : « Les ombres nous regardent »**

Le cœur de la DA, ce sont les ombres : treize silhouettes noires sans visage, serrées les unes contre les autres, avec des yeux ouverts qui brillent. Une par joueur. Elles sont au centre de tous les écrans, plus grandes que tout le reste sauf le titre. On lit l'état de la partie dans leurs yeux : ouverts, fermés, ou vides pour les fantômes.

Derrière elles, un seul grand aplat de lumière change avec la phase. Le rouge sombre est la couleur de base, celle de l'ouverture et de la nuit. Le bleu nuit et l'orange du feu viennent pour l'assemblée, l'aube pâle pour le réveil.

L'émission tient sur cette économie : du noir, du rouge, du crème, et presque rien d'autre. On la garde.

L'app a trois modes, synchronisés en direct. Quand l'admin change de phase, la présentation et les téléphones suivent aussitôt.

| Mode | Distance | Rôle | Densité |
|---|---|---|---|
| Présentation (projecteur du salon) | 3 à 5 m | Plonger la pièce dans l'ambiance, expliquer les règles, montrer le timer | Une idée par écran |
| Utilisateur (téléphone du joueur) | 30 cm, caché | Un secret ou un geste | Une seule action par écran |
| Admin (régie du présentateur) | 50 cm, dans le noir | Savoir où on en est, déclencher la suite | Tout visible sans défiler |

**Key Characteristics:**
- Des ombres noires sans traits, dont seuls les yeux vivent.
- Rouge sombre, noir et crème. Le bleu nuit et le feu pour l'assemblée.
- Lettres hautes et étroites, comme gravées au-dessus d'une porte.
- La lumière raconte la phase : les ombres restent, le fond change.
- Des silences : un écran noir et un seul mot valent mieux qu'une animation.

### Ce qu'on a vu à l'écran

Relevé sur l'affiche et la bande-annonce de la saison 1, l'épisode 1 de la saison 3 et la vidéo d'ambiance officielle. La colonne de droite dit quoi en faire.

| Dans l'émission | Dans l'app |
|---|---|
| Affiche verticale : cinq ombres noires aux yeux blancs et rouges, penchées autour du titre, sur un dégradé rouge | **L'élément central** : les joueurs sont ces ombres |
| Cabanes en ogive, disposées en rayons autour d'un foyer, filmées au drone | L'emblème au dos des cartes |
| Nuit bleue, façades éclairées par le dessous, braises | L'assemblée : le feu éclaire les ombres par derrière |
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

Du rouge sombre, du noir, du crème. Le reste est un éclairage de passage.

### Primary
- **Rouge** (`rouge`) : le fond de l'app, en dégradé vertical `#110102` vers `rouge`, puis noir en bas. Texte `creme` dessus (8,9:1).
- **Ombre** (`ombre`) : le corps des silhouettes et le bas de l'écran, où tout se fond.
- **Œil** (`oeil`) et **Iris** (`iris`) : les yeux des ombres, et rien d'autre.

### Secondary
- **Loup** (`loup`) : la face de la carte loup, la case choisie au vote, la victoire des loups.
- **Feu** (`feu`, alias `primary`) : l'action principale de l'admin et la phase en cours. Texte `encre` dessus (8,7:1).
- **Braise** (`braise`) : la lueur derrière les ombres pendant l'assemblée. Jamais en petit texte.
- **Sang** (`sang`) : fond du coin confidences, sur une tablette à part.

### Tertiary
- **Forêt** (`foret`) : le jour, le réveil, les quêtes en extérieur.
- **Parchemin** (`parchemin`) : les règles et les quêtes. Texte `encre` dessus (11,2:1).

### Neutral
- **Nuit** (`nuit`) : le ciel de l'assemblée et les cartons noirs.
- **Cabane** (`cabane`) : surfaces posées sur la nuit, dos des cartes.
- **Lune** (`lune`) : contrôles au repos et traits fins.
- **Brume** (`brume`) : texte secondaire (9,3:1 sur `nuit`) et tout ce qui touche aux fantômes.
- **Crème** (`creme`) : texte principal (15,9:1 sur `nuit`) et cartes du village.
- **Encre** (`encre`) : texte sur fond clair. Un noir chaud, jamais `#000` pour du texte.

### La lumière par phase

Une phase change les variables du ciel, des arbres et du halo derrière les ombres, avec une transition lente. Les valeurs sont dans `design/tokens.css`, sous `[data-phase]`.

| Phase | Lumière | Le projecteur montre |
|---|---|---|
| Ouverture | Rouge | Le titre, toutes les ombres, yeux ouverts |
| Moment libre | Crépuscule mauve, lueur chaude | Les ombres clignent des yeux |
| Le village s'endort | Rouge presque noir | Les yeux se ferment un par un |
| Conseil des loups | Rouge presque noir | Tous les yeux fermés, trois paires d'yeux rouges dans le noir au-dessus |
| Réveil | Aube pâle, forêt verte | Carton noir, puis les yeux se rouvrent, sauf un |
| Quête 1, les objets | Parchemin | La règle, puis la grille de 12 objets et le timer |
| Quête 2, les scellés | Nuit, une lanterne sur le coffre | La règle, puis le coffre et le timer |
| Assemblée | Nuit bleue, feu derrière | Les ombres ; celle qui vient de voter cligne des yeux |
| Victoire du village | Lever de soleil, tous les yeux ouverts | « Le village a gagné » |
| Victoire des loups | Fond `loup`, seuls les loups gardent les yeux ouverts, en rouge | « Les loups ont gagné » |

### Named Rules
**The Same Eyes Rule.** Toutes les ombres vivantes ont les mêmes yeux : même blanc, même iris, même façon de cligner. Des yeux rouges sur une seule ombre désigneraient un loup. Les yeux rouges du conseil flottent dans le noir, à une place fixe, sans lien avec un joueur.

**The Neighbour Rule.** Vu à deux mètres, le téléphone d'un loup et celui d'un villageois sont identiques. Tous les téléphones vivants sont rouges, donc la carte rouge du loup ne se remarque pas. Même luminosité, mêmes boutons, aucun son, aucune vibration.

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

- **Projecteur** : 16:9 plein écran, sans curseur ni défilement. Titre en haut au centre. Les ombres occupent toute la largeur et les deux tiers bas : les plus grandes sur les bords, les plus petites au milieu, pour qu'elles se penchent vers le titre. Prénoms sur le noir, en bas, sur deux lignes alternées.
- **Téléphone** : une colonne, marges de 22px égales à gauche et à droite. Titre en haut, contenu au milieu, bouton en bas sous le pouce. Respecter `env(safe-area-inset-bottom)`.
- **Grille de vote** : trois colonnes, écart de 6px, pour que 12 ombres tiennent sans défiler sur 390 × 844.
- **Régie** : trois colonnes alignées en haut (phases, joueurs, son et action). Sous 1000px, une seule colonne, l'action suivante d'abord.
- Espacement : 6 / 12 / 22 / 40 / 64. Serré dans un groupe, large entre deux groupes.

## Elevation & Depth

La profondeur vient de la lumière, pas des cadres. Trois plans suffisent : le ciel, une forêt lointaine en option, les ombres. Les ombres sont toujours éclairées par derrière, jamais de face.

### Shadow Vocabulary
- **Carte posée** (`box-shadow: 0 18px 30px #0009`) : la carte de rôle, seul objet qui a une ombre.
- **Foyer** (dégradé radial `feu` vers `braise` vers transparent) : derrière les ombres, uniquement au projecteur.

Un grain léger (`feTurbulence`, opacité 0,16, mode `overlay`) est permis sur le projecteur. Pas sur les téléphones : il coûte de la batterie et gêne la lecture.

## Shapes

- **L'ombre** est la forme signature : contour organique, tête ovale un peu penchée, épaules tombantes, un seul signe distinctif (queue de cheval, bonnet, chapeau, capuche). Aucun détail à l'intérieur du noir : ni bouche, ni nez, ni vêtement.
- **L'œil** : une amande irrégulière, jamais symétrique, un peu trop grande pour la tête. Les deux yeux n'ont pas la même taille.
- **L'ogive** des cabanes reste dans l'emblème seulement.
- **Le carré** est réservé aux cartes, avec un bord noir épais (5 % du côté) et un angle de 10px.
- **Les contrôles** ont un angle de 4px, comme une planche coupée. Pas de pilules.
- **La flèche à la main** : trait crème de 4px, bouts ronds, un seul arc. Elle relie un nom à une carte, rien d'autre.
- **Le trait linogravure** : bords légèrement mangés avec `feDisplacementMap` (échelle 1,4 à 3,2), sur les cartes et l'emblème seulement.

L'emblème est un cercle de treize cabanes autour d'un feu (`#cercle` dans la planche). Il est au dos de toutes les cartes et sert d'icône à l'app.

## Components

### Les ombres
Le composant principal, sur la présentation, au vote et chez les fantômes. Les 13 dessins sont dans [`design/ombres.json`](design/ombres.json) : `corps` (tracés SVG), `yeux` (x, y, taille, angle), `rot` et `miroir`. Le rendu est la fonction `corps()` de la planche, à reprendre telle quelle.
- **Choix** : à l'arrivée, chaque joueur choisit son ombre parmi celles qui restent. L'app n'en attribue jamais une d'après un prénom.
- **Vivant** : corps noir, yeux ouverts, un clignement de temps en temps, chacun à son rythme.
- **Endormi** : une simple courbe claire à la place de l'œil.
- **Fantôme** : silhouette pâle et translucide, yeux vides, bas du corps qui s'efface. Elle garde sa place dans le groupe.
- **A voté** : un clignement appuyé. Ne jamais montrer pour qui.
- **Désigné** : tous les regards se tournent vers l'accusé (variable `--rx` sur l'iris, voir `regarder()` dans la planche). C'est l'image forte de l'assemblée.
- L'ordre est celui des places, jamais celui des rôles.

### La carte de rôle
Secrète par défaut. Le dos est identique pour tous.
- **Repos** : fond d'écran rouge, dos de carte bleu nuit, emblème crème, bouton « Maintenir pour voir ».
- **Maintenu** : la carte pivote en 700ms, le nom du rôle apparaît avec la flèche.
- **Relâché, onglet quitté ou écran verrouillé** : retour immédiat au dos (`pointerup`, `pointercancel`, `blur`, `visibilitychange`).
- **Faces** : loup noir sur `loup`. Villageois `encre` sur `creme`. Rôles spéciaux, pas encore choisis : un aplat franc et un motif noir, sans rouge.
- Le téléphone ne reçoit que son propre rôle. Un rôle caché en CSS est un rôle visible.

### Boutons
- **Principal** : fond `creme` sur les écrans rouges, fond `feu` dans l'admin. 56px de haut, pleine largeur sur téléphone. Un verbe et son objet : « Voter contre Eytan », « Réveiller le village ».
- **Secondaire** : trait `brume` de 1px, fond transparent.
- **Survol** : fond `feu-vif` dans l'admin. **Appui** : descend de 1px, échelle 0,985, en 120ms. **Focus** : contour `feu` de 2px, décalé de 3px.
- **Envoi** : le libellé devient « Vote envoyé ». **Échec** : « Pas de réseau. Réessaie. », sans rouge.

### Le vote
- Une grille d'ombres aux yeux fermés, le prénom dessous. L'ombre choisie ouvre les yeux, son fond passe en `loup` avec un contour `creme`.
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
Le téléphone quitte le rouge et passe en bleu, du noir vers la brume. Titre « Tu es un fantôme », son ombre devenue pâle, et un seul bouton : « Lever la main », pour « Rappelle ton ex ».

### La régie
- L'action suivante est le seul bouton plein.
- Les rôles sont masqués par défaut et s'affichent au maintien, comme pour les joueurs.
- Coins de caméra blancs et point REC autorisés ici, autour du retour projecteur.
- Le timer n'existe que pour les quêtes. Ailleurs, le présentateur décide du rythme.

## Motion

Le mouvement est lent chez les ombres et brutal dans les annonces.

| Moment | Mouvement | Durée |
|---|---|---|
| Changer de phase | La lumière glisse, rien ne bouge de place | 2400ms, `cubic-bezier(.65,0,.35,1)` |
| Le village s'endort | Les yeux se ferment un par un, de gauche à droite | 180ms d'écart |
| Cligner | L'œil s'écrase puis se rouvre | 250ms, toutes les 5 s environ |
| Regarder l'accusé | Les iris glissent ensemble | 500ms, `cubic-bezier(.22,1,.36,1)` |
| Annonce mot par mot | Coupe franche, aucun fondu | au clic du présentateur |
| Retourner la carte | Rotation sur l'axe vertical | 700ms, `cubic-bezier(.22,1,.36,1)` |
| Appuyer | 1px et échelle 0,985 | 120ms |

Les regards qui se tournent vers l'accusé sont le grand moment de la soirée : ne rien ajouter qui leur fasse concurrence. Le corps des ombres ne bouge jamais. Avec `prefers-reduced-motion`, plus de clignement et les changements sont instantanés.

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
- **Do** tester le projecteur dans le noir : le contour des ombres doit rester lisible, même avec un projecteur fatigué. Si le noir se perd, éclaircir le fond, pas les ombres.
- **Do** fermer tous les yeux pendant le conseil des loups, y compris ceux des loups.
- **Do** mettre les ombres au centre : si un écran de présentation n'en a pas, il lui faut une bonne raison (règles, timer, carton noir).
- **Do** garder une seule action pleine par écran.
- **Do** baisser la luminosité générale des téléphones la nuit : rouge presque noir, pas de grand aplat clair.
- **Do** garder les cibles tactiles à 52px, avec un minimum de 44px.
- **Do** aligner les bords gauche et droit de tous les blocs d'un écran.

### Don't:
- **Don't** utiliser le violet des premiers blocs Notion comme fond.
- **Don't** donner aux ombres un visage, une bouche, des habits ou une couleur.
- **Don't** se servir du rouge pour dire « erreur » : ici, le rouge est le décor.
- **Don't** reprendre le logo de l'émission, ses cartes, ses photos ou celles du jeu de société. Les ombres, l'emblème et le loup de la planche sont des dessins originaux.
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
