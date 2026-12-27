import { CATS, lineOf, num } from "./food"
import type { MenuMeal } from "./menu"
import type { Profile } from "./types"
import { dayAt, iso, MEALS, persons, total, view, type ShopSource } from "./store"

export type Sheet =
  | { t: "account" }
  | { t: "food"; date: string; slot: string; text: string; planned: boolean; kcal: string; prot: string; carb: string; fat: string }
  | { t: "recipe"; id: string; n: number; k?: number }
  | { t: "edit"; id?: string; name: string; serv: string; min: string; cat: string; ing: string; ste: string }
  | { t: "slot"; slot: string; change: boolean; q: string }
  | { t: "plan"; id: string; n: number; day: string; meal: string }
  | { t: "shop"; src: ShopSource[]; skip: string[] }
  | { t: "item"; id: string; name: string; qty: string; unit: string; aisle: string }
export type Quiz = Profile & { step: number; know: boolean; sex: "" | "f" | "h"; age: string; cm: string; kg: string; act: string; goal: string; kcalText: string; menu: MenuMeal[]; off: number }
export function openQuiz(): Quiz {
  const p = view("settings").get("profile")?.profile
  return {
    ...(p ?? { kcal: 0, persons: persons(), meals: MEALS.map(([m]) => m), yes: [], no: [], other: "", diets: [], dishes: 6, breakfasts: 2, snacks: 2, minutes: 0 }),
    step: 0, know: !!p, sex: "", age: "", cm: "", kg: "", act: "1.375", goal: "0", kcalText: p ? String(p.kcal) : "", menu: [], off: new Date().getDay() === 0 ? 1 : 0,
  }
}
export const profileOf = ({ kcal, persons, meals, yes, no, other, diets, dishes, breakfasts, snacks, minutes }: Quiz): Profile => ({ kcal, persons, meals, yes, no, other, diets, dishes, breakfasts, snacks, minutes })
export const openFood = (date: string, slot: string, text = "", planned = false): Sheet => ({ t: "food", date, slot, text, planned, kcal: "", prot: "", carb: "", fat: "" })
/** Onglet Recettes : les siennes, ou les idées à piocher. */
export type From = "mine" | "ideas"
/** `ago` : jour affiché dans le suivi, en jours avant aujourd'hui. */
export type Ui = { ago: number; off: number; day: number | null; cat: string; from: From; add: string; rq: string; sheet: Sheet | null; quiz: Quiz | null }
/* Le dimanche, on prépare la semaine suivante. */
export const emptyUi: Ui = { ago: 0, off: new Date().getDay() === 0 ? 1 : 0, day: null, cat: "", from: "mine", add: "", rq: "", sheet: null, quiz: null }

export const PIECE = "piece"
export const openRecipe = (id: string, n = persons(), k = 1): Sheet => ({ t: "recipe", id, n, k })
export const openSlot = (slot: string, change = false): Sheet => ({ t: "slot", slot, change, q: "" })
export const openPlan = (id: string, n: number): Sheet => ({ t: "plan", id, n, day: iso(dayAt(0)), meal: "soir" })
export const openShop = (src: ShopSource[]): Sheet => ({ t: "shop", src, skip: [] })
export function openEdit(id?: string): Sheet {
  const r = id ? view("recipes").get(id) : undefined
  return { t: "edit", id, name: r?.name ?? "", serv: String(r ? num(r.servings) : persons()), min: r?.minutes ? String(r.minutes) : "", cat: r?.cat ?? CATS[0], ing: (r?.ingredients ?? []).map(lineOf).join("\n"), ste: (r?.steps ?? []).join("\n") }
}
export function openItem(id: string): Sheet | null {
  const i = view("items").get(id)
  if (!i) return null
  const q = total(i), big = q !== null && q >= 1000 && (i.unit === "g" || i.unit === "ml")
  return { t: "item", id, name: i.name, qty: q === null ? "" : String(Math.round((big ? q / 1000 : q) * 100) / 100).replace(".", ","), unit: big ? (i.unit === "g" ? "kg" : "l") : i.unit || PIECE, aisle: i.aisle }
}
