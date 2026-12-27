export type Ingredient = { name: string; qty: number | null; unit: string; aisle?: string; section?: string }
export type Recipe = { name: string; servings: number; minutes?: number; cat: string; fav?: boolean; ingredients: Ingredient[]; steps: string[] }
/** Recette proposée. `auto` : le questionnaire peut la mettre dans un menu. */
export type Idea = Recipe & { auto: boolean; level?: string; chef?: string; url?: string }
/** `parts` : quantité apportée par chaque source (« m » = à la main, sinon un repas ou une recette). */
export type Item = { name: string; unit: string; aisle: string; done: boolean; parts: Record<string, number | null> }
export type Meal = { date: string; name: string; recipeId?: string; servings?: number; listed: boolean; portion?: number }
/** Ce qui a été mangé. Les valeurs sont figées : modifier la recette plus tard ne change pas l'historique. */
export type Log = { date: string; slot: string; name: string; recipeId?: string; planned: boolean; kcal: number; prot: number; carb: number; fat: number }
/** Réponses au questionnaire. L'âge, la taille et le poids servent au calcul et ne sont pas gardés. */
export type Profile = { kcal: number; persons: number; meals: string[]; yes: string[]; no: string[]; other: string; diets: string[]; dishes: number; breakfasts: number; snacks: number; minutes: number }
export type Settings = { servings?: number; map?: Record<string, string>; profile?: Profile; later?: boolean }
export type Collections = { recipes: Recipe; items: Item; plan: Meal; settings: Settings; log: Log }
export type Col = keyof Collections
export type Op = { [C in Col]: [C, string, Collections[C] | null] }[Col]
