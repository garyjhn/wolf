---
name: Loup-Garou
description: Un théâtre d'ombres en papier découpé. Du noir, des yeux blancs, une seule lumière à la fois.
colors:
  primary: "#96141a"
  encre: "#0b0709"
  papier: "#f4f1ea"
  rouge: "#96141a"
  rouge-2: "#640d13"
  olive: "#83843a"
  olive-2: "#565a29"
  bleu: "#23486c"
  bleu-2: "#17324d"
  sable: "#d9b98c"
  lune: "#ddd0c4"
  jaune: "#f5b000"
  nuit: "#0b0f17"
  cabane: "#111a26"
  trait: "#24364a"
  brume: "#9db4cf"
  feu: "#f0a052"
  feu-vif: "#f7b36e"
typography:
  display:
    fontFamily: "Bahiana, Mouse Memoirs, Impact, sans-serif"
    fontSize: "9rem"
    fontWeight: 400
    lineHeight: 0.88
  over:
    fontFamily: "Bahiana, Mouse Memoirs, Impact, sans-serif"
    fontSize: "3.8rem"
    fontWeight: 400
    lineHeight: 1.1
  headline:
    fontFamily: "Bahiana, Mouse Memoirs, Impact, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 400
    lineHeight: 0.95
  engraved:
    fontFamily: "Abril Fatface, Bodoni 72, serif"
    fontSize: "3.6rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.1em"
  name:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "5.75rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: "0px"
  sm: "4px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "22px"
  lg: "40px"
  xl: "64px"
components:
  button-player:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.encre}"
    rounded: "{rounded.sm}"
    height: "56px"
    padding: "0 26px"
  button-admin:
    backgroundColor: "{colors.feu}"
    textColor: "{colors.encre}"
    rounded: "{rounded.sm}"
    height: "56px"
  button-admin-hover:
    backgroundColor: "{colors.feu-vif}"
  job-band:
    backgroundColor: "{colors.jaune}"
    textColor: "#000000"
  vote-tile:
    backgroundColor: "{colors.rouge-2}"
    textColor: "{colors.papier}"
    rounded: "{rounded.sm}"
  victim-moon:
    backgroundColor: "{colors.lune}"
    textColor: "{colors.encre}"
---

# Design System: Loup-Garou

Planche vivante : ouvrir [`design/planche.html`](design/planche.html) dans un navigateur et cliquer sur les phases. Les scènes sont dans [`design/scenes/`](design/scenes), les variables CSS dans [`design/tokens.css`](design/tokens.css), les références en images dans [`design/inspiration.md`](design/inspiration.md).

![La foule des ombres à l'ouverture](design/images/ouverture.jpg)

## Overview

**Creative North Star : « Le théâtre d'ombres »**

Tout se passe comme derrière un drap éclairé : des formes noires en papier découpé, des yeux blancs, et une seule couleur de lumière à la fois. C'est la langue du générique de l'émission, relevé image par image. Nos dessins et nos compositions sont à nous.

Les ombres sont les personnages principaux. Une ombre par joueur, treize en tout.

**Key Characteristics:**
- Une seule lumière par écran : rouge, olive ou bleu. Jamais deux.
- Du noir en masse : la moitié de l'image au moins. Les corps se fondent, il ne reste que les regards.
- Des échelles démesurées : une tête qui sort du cadre à côté d'une silhouette minuscule.
- Une bande de cinéma 2,35:1 sur fond noir, du grain, des poussières.
- Un mouvement saccadé, 8 à 12 images par seconde, et des coupes franches.

L'app a trois modes, synchronisés en direct. Quand l'admin change de phase, les autres suivent aussitôt.

| Mode | Distance | Rôle |
|---|---|---|
| Présentation (projecteur du salon) | 3 à 5 m | Plonger la pièce dans l'ambiance, donner la règle, montrer le timer |
| Utilisateur (téléphone du joueur) | 30 cm, caché | Un secret ou un geste, une seule action par écran |
| Admin (régie du présentateur) | 50 cm, dans le noir | Savoir où on en est, déclencher la suite |

### Le générique, plan par plan

Relevé tous les huitièmes de seconde sur [l'épisode 1 de la saison 3, de 3:57 à 4:09](https://www.youtube.com/watch?v=39qAgFUEvBg&t=237s). Douze secondes, huit plans.

| Temps | Lumière | Composition | Mouvement et transition | Chez nous |
|---|---|---|---|---|
| 3:56,8 | Noir, puis rouge | Quatre paires d'yeux dans le noir | Coupe franche depuis la forêt en plein jour. La lumière s'ouvre au centre comme un iris | `ouverture` : les yeux d'abord, la lumière ensuite |
| 3:57 à 3:58 | Rouge | Une foule d'ombres, de l'enfant minuscule au géant coupé par le cadre | Recul rapide de la caméra, les corps glissent à des vitesses différentes | `ouverture` : treize ombres, treize tailles |
| 3:58,1 | Rouge | Un visage immense, puis on traverse son œil | L'œil avale l'image, rayons grattés, plan suivant | Transition vers la première phase, en option |
| 3:58,3 à 3:58,7 | Rouge | Un loup noir se dresse sur ses pattes arrière, gueule ouverte | Quelques poses tenues, pas d'images intermédiaires. Cercles grattés à la craie | `carte-loup` |
| 3:58,8 à 3:59,4 | Rouge et noir inversés | Le loup devient rouge et géant, la nuit devient noire. Une lune griffonnée | L'inversion fait la coupe | `victime` : le loup rouge ouvre la gueule sur la lune |
| 3:59,5 à 4:00,3 | Olive | Des corps longs et maigres dansent sur des blocs de pierre, herbes au pied | Poses tenues, rythme sec | `libre`, `quete`, `chrono` |
| 4:00,4 à 4:01,8 | Bleu | La même danse vire au bleu en une image, puis le sol s'enroule et devient le cercle des cabanes. Titre beige | La couleur change, la pose continue | `nuit`, `assemblee` |
| 4:02 à 4:04 | Rouge | Un loup géant penché sur une fillette, entre les troncs | La caméra remonte, le loup cligne une fois et baisse la tête | `conseil` : trois loups penchés sur le village |
| 4:04 à 4:08,7 | Olive | Un enfant tend une main plus grande que lui vers nous. Titre de l'épisode | Le poing sort de l'ombre et s'ouvre d'un coup | `quete` : la main géante tient la clé |
| 4:08,8 | Noir | « JOUR 1 » minuscule et son filet orné | Coupe franche, silence | Le carton noir |

Constantes de tous les plans : bande de 2,35:1, coins qui tombent dans le noir, grain de pigment, poussières blanches, bords coupés aux ciseaux, crédits blancs posés par-dessus l'action sans la contourner.

## Colors

Trois lumières. Chacune a un cœur, un milieu et un bord presque noir, en dégradé radial. Les valeurs ont été prélevées sur les images puis arrondies.

### Primary
- **Rouge** (`rouge`, `rouge-2`) : les loups, le danger, l'ouverture. Texte `papier` : 7,7:1 au cœur.
- **Olive** (`olive`, `olive-2`) : le jeu, les gens éveillés, les quêtes. Texte `papier` : 3,5:1 au cœur, donc grands titres et chiffres seulement. Les consignes se placent sur `olive-2` (6,4:1).
- **Bleu** (`bleu`, `bleu-2`) : le village, la nuit, l'assemblée. Texte `papier` : 8,4:1.

### Neutral
- **Encre** (`encre`) : toutes les silhouettes. Un noir un peu chaud.
- **Papier** (`papier`) : les yeux et le texte. Rien d'autre n'est blanc.
- **Lune** (`lune`) et **Sable** (`sable`) : la lune, le dos des cartes, quelques fenêtres.
- **Jaune** (`jaune`) : le bandeau de métier sur les fiches des participants, et nulle part ailleurs.
- **Nuit**, **Cabane**, **Trait**, **Brume**, **Feu** : l'admin seulement.

### La lumière par phase

| Phase | Scène | Lumière | Texte |
|---|---|---|---|
| Ouverture | `ouverture.svg` | Rouge | Ce soir / Loup-garou |
| Début d'un jour | carton noir | Aucune | Jour 2 |
| Moment libre | `libre.svg` | Olive | Jour 2 / Moment libre |
| Quête, annonce | `quete-<id>.svg`, sinon `quete.svg` | Olive | Quête du jour / son nom |
| Quête, timer | la même image | Olive | Le nom en petit, le timer à la place du titre |
| Quête des morts | `quete-morts.svg` | Olive | Nuit 3 / La quête des morts, puis le timer |
| Un mort revient | l'ombre du joueur | Olive | Son prénom seulement, jamais sa carte |
| Explications | `regles-*.svg`, `role-*.svg` (`regles.py`) | Une par slide | Un dessin et un nom, les maîtres du jeu parlent par-dessus |
| Élection du Maire | `election.svg` | Bleu | Jour 1 / L'élection du Maire, puis l'ombre de l'élu |
| Assemblée | `assemblee.svg` | Bleu | Jour 2 / L'assemblée |
| Le village s'endort | `nuit.svg` | Bleu | Nuit 2 / Le village s'endort |
| Conseil des loups | `conseil.svg` | Rouge | Les loups / ouvrent les yeux |
| Réveil, annonce de la victime | `victime.svg` | Rouge sur noir | Cette nuit / le prénom, écrit dans la lune |
| Victoire du village | `libre.svg` | Olive | Le village / a gagné |
| Victoire des loups | `conseil.svg` | Rouge | Les loups / ont gagné |

### Named Rules
**The One Light Rule.** Un écran, une couleur. Si une scène a besoin d'une deuxième teinte, c'est du noir ou du blanc.

**The Same Eyes Rule.** Les ombres des joueurs ont toutes les mêmes yeux blancs, sans pupille. Une pupille noire désigne un loup : elle n'existe que sur les loups des scènes, jamais sur l'ombre d'un joueur.

**The Neighbour Rule.** Les téléphones des joueurs sont tous rouges et tous pareils. Même bouton, même luminosité, aucun son, aucune vibration. Seule la carte retournée change, à l'écart et le temps d'un appui.

## Typography

**Display Font :** Bahiana, des capitales étroites découpées à la main, proches des crédits du générique
**Label Font :** Abril Fatface, pour les cartons « Jour 2 »
**Body Font :** Jost, un Futura libre, pour les consignes et les fiches

Les trois sont sur Google Fonts, à charger avec `next/font/google`.

### Hierarchy
- **Crédit** (Bahiana, 7,6 % de la largeur) : deux lignes centrées, une petite (42 %) puis une grande. « Nuit 2 / Le village s'endort ». Posé par-dessus l'action, comme dans le générique.
- **Timer** (Bahiana, 21 % de la largeur) : quatre chiffres, sans deux-points, chacun dans une case de largeur fixe.
- **Carton** (Abril Fatface, 3 % de la largeur, espacement 0,1em) : minuscule au centre du noir, un filet orné dessous.
- **Headline** (Bahiana, 52px) : titre d'un écran de téléphone.
- **Nom de fiche** (Jost 900 italique, capitales) et **métier** (Jost 800 italique, capitales).
- **Body** (Jost 400, 17px) : consignes, en une phrase. Au projecteur, 2,15 % de la largeur en graisse 500.

Deux Sacha : écrire « Sacha D. » et le second avec l'initiale de son nom.

## Layout

- **Présentation** : fond noir 16:9, bande 2,35:1 centrée. La scène remplit la bande, le grain passe dessus, le texte en dernier. Aucun curseur.
- **Place du texte** : au centre par défaut. `--x` et `--y` le décalent quand un visage passe dessous, voir l'objet `PH` de la planche.
- **Téléphone** : une colonne, marges égales de 22px, bouton en bas sous le pouce, `env(safe-area-inset-bottom)` respecté.
- **Grille de vote** : trois colonnes, écart de 6px, pour tenir sans défiler sur 390 × 844.
- **Admin** : trois colonnes (phases, joueurs, son et action). Sous 1000px, une seule.

## Elevation & Depth

Pas d'ombre portée : la profondeur vient des tailles et de trois valeurs de noir. Le plus loin est teinté par la lumière (`#4a0d11` sur rouge, `#10243a` sur bleu), le plus proche est `encre`.

- **Grain** : `design/scenes/grain.png`, tuile de 512px par-dessus chaque scène, déplacée quatre fois par demi-seconde. Il s'applique aussi aux fiches et aux téléphones de la planche ; le retirer des téléphones si la batterie souffre.
- **Vignette** : elle est dans le dégradé de la lumière. Ne pas en ajouter une autre.

## Shapes

- **Papier découpé** : contours en petites facettes irrégulières, jamais de courbe parfaite. C'est `chemin()` dans le générateur.
- **Humains en buste** : tête ovale, cou fin, épaules tombantes, un seul signe distinctif (chignon, chapeau, bonnet). Rien à l'intérieur du noir.
- **Humains en pied** : très longs, très maigres, articulations marquées, doigts écartés.
- **Yeux humains** : deux galets blancs de tailles différentes, un peu penchés.
- **Loups** : angles, oreilles en lames, poils en dents de scie, amande blanche à pupille noire.
- **Lune** : un disque mal coupé, entouré de cercles griffonnés.
- **Ogive** : la forme des cabanes et de leurs portes.
- **Contrôles** : angle de 4px. Les scènes et les fiches n'ont aucun arrondi.

## Components

### Les scènes
Huit scènes et quatre cartes, en SVG animés et sans texte, à afficher telles quelles.

```html
<div class="bande">
  <img src="/scenes/nuit.svg?3" alt="">
  <h1 class="credit"><small>Nuit 2</small>Le village s'endort</h1>
</div>
```

- Changer le numéro après `?` à chaque affichage : l'animation repart de zéro. C'est indispensable pour `ouverture`, où les yeux s'allument avant la lumière.
- Pour modifier un dessin : `design/scenes/generer.py`, puis `python3 generer.py`. Ne pas retoucher les SVG à la main.

### Les ombres
Treize bustes dans [`design/ombres.json`](design/ombres.json) : `corps` (tracés), `yeux` (x, y, taille, angle), `rot`, `miroir`. Le rendu est la fonction `corps()` de la planche.
- **Choix** : chaque joueur choisit son ombre. L'app n'en attribue jamais une d'après un prénom.
- **Vivant** : yeux ouverts, un clignement de temps en temps. **Endormi** : deux courbes blanches. **Fantôme** : silhouette pâle, yeux vides, bas du corps effacé.
- L'ordre est celui des places, jamais celui des rôles.

### La fiche d'un participant
Le format de l'émission, au 4:5 (1080 × 1350). Tailles en part de la largeur.
- **Photo** : buste, regard caméra, visage grave, fond `#980016` uni, contre-jour rouge sur le contour de la personne. Le bas descend vers un bordeaux `#2c0b12`.
- **Prénom** : Jost 900 italique, capitales, blanc, 8,5 %, en bas à gauche.
- **Métier** : juste dessous, dans un bandeau `jaune` penché de 1,8 degré, texte noir, 3,6 %.
- **Phrase** : deux ou trois lignes sous le métier, Jost 400 blanc, 3,3 %.
- **Sans photo** : une silhouette neutre avec un « ? » sur la fiche. Dans l'app, l'ombre du joueur.

### Les cartes
Carrées, bord `papier`, dos commun à emblème beige (treize cabanes autour d'un feu).
- `carte-loup` : loup noir sur rouge. `carte-village` : trois ombres sur olive. `carte-special` : une ombre seule sur bleu, en attendant le choix des rôles.
- Au téléphone, la carte se voit tant que le doigt appuie et se cache sur `pointerup`, `pointercancel`, `blur` et `visibilitychange`.
- Le téléphone ne reçoit que son propre rôle. Un rôle caché en CSS est un rôle visible.

### L'écran de quête
L'écran est un support, rien à lire : une image et le nom, puis le timer sur cette même image. Ce sont les maîtres du jeu qui expliquent (choix de Jossua) ; leurs textes sont dans `/mj`. Chacune des 8 quêtes a son image, dessinée par `design/scenes/quetes.py`. Une quête ajoutée à la main garde `quete.svg`. Les autres `regle-*.svg` ne servent plus.
- **Règle** : trois lignes au maximum, une action par ligne. Le présentateur explique le reste à l'oral.
- **Timer** : l'admin choisit la durée et lance. Aucune durée par défaut.
- **En pause** : chiffres à 50 % et « En pause » dessous.
- **Dix dernières secondes** : l'image s'inverse à chaque seconde, silhouettes olive sur noir, comme le passage au négatif du générique (`filter` ou deuxième SVG).
- **Zéro** : « C'est fini », coupe franche. Le timer ne change jamais de phase seul.
- **Admin** : « Lancer », « Mettre en pause », « Ajouter 30 secondes ».
- **Synchronisation** : enregistrer l'heure de fin en base, calculer le reste sur chaque écran.

### Le carton noir
Noir complet, « Jour 2 » et son filet. Le présentateur le fait avancer.

### Boutons
- **Joueur** : fond `papier`, texte `encre`. **Admin** : fond `feu`. 56px de haut, un verbe et son objet : « Voter contre Eytan ».
- **Appui** : descend de 1px, échelle 0,985, 120ms. **Focus** : contour `feu` de 2px, décalé de 3px.
- **Envoi** : « Vote envoyé ». **Échec** : « Pas de réseau. Réessaie. », sans rouge.

### Le vote
Une grille d'ombres aux yeux fermés. L'ombre choisie ouvre les yeux, son fond s'éclaire, contour `papier`. Rien n'est présélectionné, et on peut changer d'avis jusqu'à la fermeture du vote.

### L'écran fantôme
Le téléphone quitte le rouge pour le bleu. « Tu es un fantôme », l'ombre devenue pâle, un seul bouton.

### L'admin
Sobre et sans grain. L'action suivante est le seul bouton plein. Les rôles sont masqués et s'affichent au maintien.

## Motion

Tout avance par saccades, comme un pantin filmé image par image. En CSS : `steps()`, jamais de courbe douce au projecteur.

| Moment | Mouvement | Réglage |
|---|---|---|
| Arrivée d'une scène | Coupe franche, puis la caméra recule de 7 % | 6 s, `steps(48)` |
| Ouverture | Les yeux seuls dans le noir, puis la lumière s'ouvre en cercle | 1,3 s d'attente, 1,5 s, `steps(15)` |
| Crédit | Le texte apparaît en fines lames horizontales. Garder une marge haute de 0,25em, sinon le masque rogne les accents | 0,55 s, `steps(6)`, 0,25 s après la coupe |
| Clignement | Trois images | toutes les 6 s, décalé pour chaque ombre |
| Danseurs, clé, coureurs | Quatre poses tenues | 3,2 s, `steps(1)` |
| Grain | Quatre positions | 0,5 s, `steps(1)` |
| Retourner la carte (téléphone) | Rotation | 700ms, `cubic-bezier(.22,1,.36,1)` |

Les phases s'enchaînent sans fondu. Avant l'annonce d'une victime, tenir le noir et couper la musique : c'est le présentateur qui lance l'image. Avec `prefers-reduced-motion`, tout est fixe.

## Sound

Le son sort de la page de présentation, reliée à l'enceinte du salon. Les téléphones sont muets et ne vibrent pas : une vibration au mauvais moment dénonce un loup.

Par défaut, cinq ambiances MP3 fabriquées pour le site (`scripts/ambiances.py`, libres de droits) :

| Moment | Ambiance |
|---|---|
| Arrivée, règles, cartes | `feu` |
| Quête | `tambours` |
| Assemblée, vote, mort d'un joueur | `tension` |
| La nuit et les loups | `foret` |
| Réveil, victoire | `aube` |

Le bouton « Musiques » remplace chacune par un MP3 de la maison, gardé dans le navigateur du projecteur. La bande originale de Leonardo Dessi est protégée : elle n'entre jamais dans le repo.

- **Démarrage** : les navigateurs bloquent le son sans geste. Le bouton « Lancer la soirée » débloque l'audio.
- **Transition** : fondu entre deux morceaux. Couper vite avant un carton noir : le silence annonce la mort.
- **Boucle** : chaque piste boucle tant que le moment dure.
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
- **Do** remplir la moitié de l'image de noir.
- **Do** couper les personnages les plus proches par le bord du cadre.
- **Do** poser le texte par-dessus les silhouettes, en blanc, sans fond ni ombre.
- **Do** tester le projecteur dans le noir du salon. Si les corps se perdent, éclaircir la lumière, pas les corps.
- **Do** garder des cibles tactiles de 44px au minimum et des bords gauche et droit égaux.

### Don't:
- **Don't** mélanger deux lumières, ni ajouter du violet.
- **Don't** dessiner un visage, une bouche ou des habits aux ombres des joueurs.
- **Don't** lisser : ni courbe parfaite, ni fondu, ni animation à 60 images par seconde au projecteur.
- **Don't** reprendre le logo, les cartes, les captures ou les personnages de l'émission. Le repo est public : on garde la langue, pas les dessins.
- **Don't** utiliser une police « horreur » dégoulinante, des emoji, des néons ou du verre dépoli.
- **Don't** afficher de timer hors des quêtes, ni choisir une durée à la place du présentateur.

## Sources

- [Bande-annonce de la saison 1, CANAL+](https://www.youtube.com/watch?v=hKOLBapT8b8)
- [Épisode 1 de la saison 3 en intégralité, CANAL+](https://www.youtube.com/watch?v=39qAgFUEvBg)
- [Une heure d'images et de sons d'ambiance, CANAL+](https://www.youtube.com/watch?v=81LqDUor82Y)
- [Bande originale, Leonardo Dessi](https://music.youtube.com/playlist?list=OLAK5uy_kcsBdiNHFDHnFh9c9I4ZTY1_3fm8My5Yk)

Les couleurs ont été prélevées sur des captures du générique. Les polices sont des équivalents libres, choisis en comparant avec les images.
