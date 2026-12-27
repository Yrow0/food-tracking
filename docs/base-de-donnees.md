# Structure de la base de données

Cloud Firestore, cinq collections indépendantes. Chaque document porte `ownerId` (sauf `profiles`, dont l'identifiant est celui de la personne), `createdAt` et `updatedAt`. Les règles d'accès sont dans `firestore.rules`.

| Collection | Un document par | Champs |
| --- | --- | --- |
| `profiles` | personne | `servings`, `preferences` (réponses au questionnaire), `aisles` (rayons choisis), `onboarded` |
| `recipes` | recette | `name`, `category`, `servings`, `minutes`, `favorite`, `ingredients[]` (`name`, `qty`, `unit`, et `section` pour « Pour la sauce »), `steps[]` |
| `meals` | repas prévu | `date` (AAAA-MM-JJ), `slot` (`matin`, `midi`, `aprem`, `soir`), `name`, `recipeId`, `servings`, `portion`, `inShoppingList` |
| `foodLog` | aliment ou repas mangé | `date`, `slot`, `name`, `recipeId`, `planned` (vrai pour un repas prévu), `kcal`, `protein`, `carbs`, `fat` : estimations pour une personne, figées au moment où c'est noté |
| `shoppingItems` | article de la liste | `name`, `unit`, `aisle`, `checked`, `parts` (quantité apportée par chaque repas, `m` pour un ajout à la main) |

- **Identifiants :** `{ownerId}_{identifiant}`. Pour un repas, `{ownerId}_{date}_{slot}` : un seul repas par créneau. Dans `foodLog`, `{ownerId}_{date}_{slot}_plan` pour le repas prévu, et une fin aléatoire pour le reste.
- **Lien :** `meals.recipeId` contient l'identifiant complet d'un document de `recipes`.
- **Requêtes de l'application :** toujours filtrées par `ownerId`, sinon les règles les refusent. Une requête sur `ownerId` et un autre champ trié ou borné, comme `date`, demande un index composite.
- **Correspondance avec le code :** `src/lib/schema.ts`.

## Première structure

Les données étaient rangées sous `users/{uid}/{recipes,items,plan,settings}`. `src/lib/migrate.ts` les recopie à la première ouverture qui suit la mise à jour, sans effacer les originaux. Quand tous les comptes auront un document dans `profiles`, on pourra retirer ce fichier, effacer `users` et retirer sa partie dans `firestore.rules`.
