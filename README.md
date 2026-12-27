# La quête du frigo

Liste de courses, repas de la semaine et recettes, sur téléphone et ordinateur. Chaque personne a son compte et ses propres données.

- **Interface :** React, TypeScript, Tailwind et shadcn (`src/`).
- **Comptes et données :** Firebase Authentication et Cloud Firestore ([structure](docs/base-de-donnees.md)). `firestore.rules` limite chacun à ses propres données ; toute modification de ce fichier est à recopier dans la console Firebase (Firestore > Règles).
- **Mise en ligne :** Cloudflare Workers compile et publie la branche principale (`npm run build`, puis `npx wrangler deploy`, réglé par `wrangler.jsonc`).
- **Aperçus :** la branche `preview` est publiée à sa propre adresse, avant de passer sur `main`. Elle utilise la même base Firebase que le vrai site.

`src/firebase-config.ts` contient l'identifiant public du projet Firebase, pas un secret. Ne jamais ajouter ici de clé de compte de service, de mot de passe ou de données personnelles exportées.

## Recettes proposées

L'onglet « Idées » réunit les plats de l'application (`src/lib/bank.ts`) et une sélection des [recettes de chefs METRO France](https://www.data.gouv.fr/datasets/recettes-de-chefs-pour-professionnels), publiées sur data.gouv.fr sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr) (attribution : METRO France, metro.fr). Elles sont adaptées : quantités et noms d'ingrédients normalisés, étapes courtes regroupées, recettes inadaptées à la maison retirées. Elles ne sont pas enregistrées en base tant que personne ne les ajoute à ses recettes.

Pour les mettre à jour, télécharger le JSON du jeu de données puis lancer `node scripts/metro.mjs fichier.json --audit`, qui réécrit `src/lib/metro.json`.

## Développement

```sh
npm ci
npm run dev
```

Avec `VITE_EMULATOR=1 npm run dev`, l'application utilise les émulateurs Firebase locaux (Auth sur le port 9099, Firestore sur le port 8080) au lieu du vrai projet.
