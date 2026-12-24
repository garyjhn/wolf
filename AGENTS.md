# Consignes pour les agents de code

Application web d'une soirée Loup-Garou entre amis, inspirée de la saison 1 de CANAL+.
Un présentateur, des joueurs sur leur téléphone, un écran projeté. Interface en français.

## À lire avant de coder

| Quoi | Où |
|---|---|
| Direction artistique | [`DESIGN.md`](DESIGN.md) (rédigé à part ; en attendant, les variables de `app/globals.css`) |
| Règles du jeu à jour | [Page Notion « Loup Garou »](https://app.notion.com/p/4406c41f4b3a80bfbfdef7a7f0b8f8d1) |
| Installation et mise en ligne | [`README.md`](README.md) |

## Commandes

```bash
npm install
npm run dev        # http://localhost:3000, sans aucun compte
npm test           # règles du jeu
npm run typecheck
npm run build
```

## Où changer quoi

| Besoin | Fichier |
|---|---|
| Rôles proposés, nombre de loups | `lib/game/roles.ts` |
| Quêtes | `lib/game/quetes.ts` |
| Règle des fantômes (textes) | `lib/game/fantomes.ts` |
| Enchaînement des phases, vote, victoire | `lib/game/regles.ts` |
| Ce que chaque écran a le droit de voir | `lib/game/vues.ts` |
| Base de données | `supabase/schema.sql`, `lib/server/store.ts` |
| Couleurs, polices | `app/globals.css` |

## Règles d'or

1. **Un téléphone ne reçoit que son propre rôle.** Toute réponse de l'API passe par `lib/game/vues.ts`.
   Ajouter un champ secret sans le filtrer là, c'est donner les loups à qui ouvre la console.
   Le test `lib/game/vues.test.ts` doit rester vert.
2. **Aucune clé dans le repo**, même privé. Elles vont dans `.env.local` ou dans Vercel.
   `SUPABASE_SECRET_KEY` ne sort jamais du serveur.
3. **La logique du jeu reste pure** (`lib/game/`, sans réseau ni base), et testée.
4. **Le présentateur a le dernier mot.** Les pouvoirs des rôles ne sont pas codés : il élimine,
   ressuscite ou passe une phase à la main.
5. **Pas de données personnelles dans le code** : les prénoms sont saisis par les joueurs.
6. **Peu de texte à l'écran, aucune durée en minutes.** Le présentateur décide du rythme.

## Pas encore décidé

- Les 3 rôles spéciaux (le présentateur les coche avant de distribuer).
- Les 2 quêtes.
- Les règles bonus des fantômes (« Hanté ! », « Esprit, es-tu là ? », départage des égalités).

Ne les fige pas dans le code sans un choix de Gary.

## Git

- Une branche par sujet, puis pull request vers `main`. Pas de push direct sur `main`.
- `git pull` avant de commencer : on travaille à plusieurs (Gary, Jossua, des agents).
- Avant de pousser : `npm test && npm run typecheck && npm run build`.

## Vercel

- Déploiement automatique de `main` une fois le repo importé dans Vercel.
- Accès en ligne de commande : `npx vercel login`, `npx vercel link`, puis `npx vercel env pull .env.local`.
- Un token Vercel ou une clé ne se colle jamais dans un fichier suivi par Git, ni dans une PR.
- Offre gratuite (Hobby) + repo privé : Vercel refuse de déployer un commit dont l'auteur n'est pas
  le propriétaire du projet
  ([doc](https://vercel.com/docs/deployments/troubleshoot-project-collaboration)).
  C'est donc Gary qui merge les PR.
