import { collection, deleteField, doc, serverTimestamp, type DocumentData, type FieldValue, type Timestamp } from "firebase/firestore"
import { db } from "./firebase"
import type { Col, Collections, Item, Log, Meal, Recipe, Settings } from "./types"

/* Passage entre l'application (types.ts) et la base. La structure est décrite dans docs/base-de-donnees.md. */
export type Owned = Exclude<Col, "settings">
export const TABLES: Record<Owned, string> = { recipes: "recipes", items: "shoppingItems", plan: "meals", log: "foodLog" }
export const OWNED = Object.keys(TABLES) as Owned[]

export const table = (c: Owned) => collection(db, TABLES[c])
export const profileRef = (uid: string) => doc(db, "profiles", uid)
/* L'identifiant commence par celui du propriétaire : unique pour tous, et un seul repas par créneau. */
export const fullId = (uid: string, id: string) => `${uid}_${id}`
export const ref = (uid: string, c: Owned, id: string) => doc(table(c), fullId(uid, id))
const localId = (uid: string, id: string) => id.slice(uid.length + 1)

type Row = Record<string, unknown>
const defined = (o: Row): Row => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))

const to: { [C in Owned]: (uid: string, id: string, d: Collections[C]) => Row } = {
  recipes: (_, __, r) => ({ name: r.name, category: r.cat, servings: r.servings, minutes: r.minutes, favorite: !!r.fav, ingredients: r.ingredients ?? [], steps: r.steps ?? [] }),
  items: (_, __, i) => ({ name: i.name, unit: i.unit ?? "", aisle: i.aisle, checked: !!i.done, parts: i.parts ?? {} }),
  plan: (uid, id, m) => {
    const [date, slot] = id.split("_")
    return { date, slot, name: m.name, recipeId: m.recipeId && fullId(uid, m.recipeId), servings: m.servings, portion: m.portion, inShoppingList: !!m.listed }
  },
  log: (uid, _, l) => ({ date: l.date, slot: l.slot, name: l.name, recipeId: l.recipeId && fullId(uid, l.recipeId), planned: !!l.planned, kcal: l.kcal, protein: l.prot, carbs: l.carb, fat: l.fat }),
}
const from: { [C in Owned]: (uid: string, d: DocumentData) => Collections[C] } = {
  recipes: (_, d) => defined({ name: d.name, cat: d.category, servings: d.servings, minutes: d.minutes, fav: d.favorite, ingredients: d.ingredients, steps: d.steps }) as Recipe,
  items: (_, d) => ({ name: d.name, unit: d.unit, aisle: d.aisle, done: d.checked, parts: d.parts }) as Item,
  plan: (uid, d) => defined({ date: d.date, name: d.name, recipeId: d.recipeId && localId(uid, d.recipeId), servings: d.servings, portion: d.portion, listed: d.inShoppingList }) as Meal,
  log: (uid, d) => defined({ date: d.date, slot: d.slot, name: d.name, recipeId: d.recipeId && localId(uid, d.recipeId), planned: d.planned, kcal: d.kcal, prot: d.protein, carb: d.carbs, fat: d.fat }) as Log,
}
export const toRow = <C extends Owned>(uid: string, c: C, id: string, data: Collections[C], createdAt?: Timestamp): Row =>
  defined({ ...to[c](uid, id, data), ownerId: uid, createdAt: createdAt ?? serverTimestamp(), updatedAt: serverTimestamp() })
export const fromRow = <C extends Owned>(uid: string, c: C, id: string, d: DocumentData): [string, Collections[C]] => [localId(uid, id), from[c](uid, d)]

/* L'application voit trois réglages (app, aisles, profile) ; la base n'a qu'un document par personne. */
const FIELDS: Record<string, string[]> = { app: ["servings"], aisles: ["aisles"], profile: ["preferences", "onboarded"] }
export function toProfile(id: string, s: Settings | null): Record<string, unknown | FieldValue> {
  if (!s) return Object.fromEntries((FIELDS[id] ?? []).map((f) => [f, deleteField()]))
  if (id === "app") return { servings: s.servings ?? 1 }
  if (id === "aisles") return { aisles: s.map ?? {} }
  return id === "profile" ? { preferences: s.profile ?? deleteField(), onboarded: true } : {}
}
export function fromProfile(d: DocumentData | undefined): Map<string, Settings> {
  const m = new Map<string, Settings>()
  if (d?.servings !== undefined) m.set("app", { servings: d.servings })
  if (d?.aisles) m.set("aisles", { map: d.aisles })
  if (d?.onboarded) m.set("profile", d.preferences ? { profile: d.preferences } : { later: true })
  return m
}
