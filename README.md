# Loup-Garou

Site de la soirée Loup-Garou, réservé aux maîtres du jeu.

| Adresse | Pour qui | Contenu |
|---|---|---|
| `/` | Le Mac relié au projecteur | Le village animé, les annonces, les règles des quêtes, le timer, la musique |
| `/mj` | Les maîtres du jeu, sur ordinateur ou téléphone | Le déroulé, les joueurs, les rôles, les quêtes |

Ce qui change dans `/mj` apparaît à l'écran en une seconde environ. L'écran ne reçoit jamais les rôles.

## Lancer sur son ordinateur

Il faut Node 22 ou plus.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000 et http://localhost:3000/mj. La partie est gardée dans `.partie.json`.

## Mettre en ligne sur Vercel

1. Importer le repo dans Vercel.
2. Onglet Storage : ajouter un Redis Upstash au projet. Les variables `KV_REST_API_*` sont créées toutes seules.
3. Ajouter la variable `CODE_MJ` : le code qui ouvre `/mj`. Un code long, que les joueurs ne devineront pas.
4. Redéployer.

Aucun code ni token dans le repo.

## Où changer quoi

| Besoin | Fichier |
|---|---|
| Rôles et quêtes proposés au départ | `lib/game/contenu.ts` |
| Phases, textes à lire, musiques | `lib/game/phases.ts` |
| Maire, Lisa, pires ennemis | `lib/game/statuts.ts` |
| Actions possibles pendant la partie | `lib/game/partie.ts` |
| Ce que l'écran a le droit de voir | `lib/game/vues.ts` |
| Animations et styles | `app/globals.css`, `components/Village.tsx` |
| Direction artistique | `DESIGN.md`, `design/tokens.css` |

Les rôles et les quêtes s'ajoutent aussi pendant la soirée, directement dans `/mj`.

Avant de pousser : `npm test && npm run typecheck && npm run build`.
