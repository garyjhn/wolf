# Consignes pour les agents de code

Site d'une soirée Loup-Garou entre amis, projeté au salon. Interface en français.
Une seule page, sans serveur ni base : tout se passe dans le navigateur du présentateur.

## À lire avant de coder

| Quoi | Où |
|---|---|
| Ordre de la soirée et règles | [`DEROULE.md`](DEROULE.md) |
| Direction artistique (elle fait foi pour le visuel) | [`DESIGN.md`](DESIGN.md) |
| Usage et mise en ligne | [`README.md`](README.md) |

`DESIGN.md` décrit aussi des téléphones et une régie : le site actuel n'a que la présentation.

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
| Morceaux de musique | `lib/soiree/musique.ts` |
| Quêtes | `lib/game/quetes.ts` et `lib/game/maison/quetes.ts` (Jossua) |
| La page et la barre du présentateur | `app/page.tsx` |
| Ombres des joueurs | `components/Village.tsx`, `design/ombres.json` |
| Scènes animées | `design/scenes/` (redessinées par `generer.py`) |
| Styles | `app/globals.css`, couleurs et polices dans `design/tokens.css` |

## Règles d'or

1. **Le repo est public** : ni nom ni photo des participants, ni solution d'énigme, ni clé.
2. **Ne pas renommer, déplacer ni supprimer les fichiers de `design/scenes/`** : la page de préparation
   de la soirée les affiche directement depuis `main`.
3. **Peu de texte à l'écran** : trois lignes par règle, aucune durée proposée comme obligatoire.
4. **Le présentateur a le dernier mot** : il élimine, fait revenir et saute une étape à la main.
   Aucun pouvoir de rôle n'est codé.
5. Ce qui est dans `lib/` reste sans réseau et testé.

## Pas branché

`lib/game/maison/` contient les règles maison de Jossua (ennemis, retours, votants), testées mais
sans écran. Le site n'en utilise que les quêtes.

## Pas encore décidé

Les 3 rôles spéciaux, les quêtes retenues et les règles bonus des fantômes. Ne pas les figer sans un choix de Gary.

## Git

- `git pull` avant de commencer : on travaille à plusieurs (Gary, Jossua, des agents).
- Jamais de push forcé.
- Avant de pousser sur `main` : `npm test && npm run typecheck && npm run build`.
