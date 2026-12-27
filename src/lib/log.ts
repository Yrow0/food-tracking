import { mealMacro } from "./menu"
import { num } from "./food"
import { sum, type Macro } from "./nutrition"
import { commit, dayAt, iso, view } from "./store"
import type { Log } from "./types"

/** Le repas prévu et ce qui s'ajoute au même moment ont des clés différentes. */
export const planKey = (slot: string) => slot + "_plan"
const extraKey = (date: string, slot: string) => `${date}_${slot}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const round = (m: Macro): Macro => ({ kcal: Math.round(m.kcal), prot: Math.round(m.prot * 10) / 10, carb: Math.round(m.carb * 10) / 10, fat: Math.round(m.fat * 10) / 10 })

export const dayLog = (date: string) => [...view("log")].filter(([, l]) => l.date === date)
export const dayTotal = (date: string) => sum(dayLog(date).map(([, l]) => l))
export const goal = () => num(view("settings").get("profile")?.profile?.kcal)
export const slotNow = () => { const h = new Date().getHours(); return h < 11 ? "matin" : h < 15 ? "midi" : h < 18 ? "aprem" : "soir" }

/** Valeurs d'un repas prévu, pour une personne ; null s'il n'a pas de recette. */
export function plannedMacro(slot: string): Macro | null {
  const m = view("plan").get(slot)
  return m?.recipeId && view("recipes").has(m.recipeId) ? mealMacro(m.recipeId, num(m.portion) || 1) : null
}
export function eatPlanned(slot: string) {
  const m = view("plan").get(slot), macro = plannedMacro(slot), [date, s] = slot.split("_")
  if (m && macro) commit([["log", planKey(slot), { date, slot: s, name: view("recipes").get(m.recipeId!)!.name, recipeId: m.recipeId, planned: true, ...round(macro) }]])
}
export const uneat = (key: string, message?: string) => commit([["log", key, null]], message)
export function logRecipe(id: string, k: number) {
  const date = iso(dayAt(0)), slot = slotNow()
  return commit([["log", extraKey(date, slot), { date, slot, name: view("recipes").get(id)!.name, recipeId: id, planned: false, ...round(mealMacro(id, k)) }]], "Noté dans ton suivi")
}
export function logFood(l: Omit<Log, keyof Macro>, m: Macro) {
  const slot = l.date + "_" + l.slot
  return commit([["log", l.planned ? planKey(slot) : extraKey(l.date, l.slot), { ...l, ...round(m) }]], "Noté dans ton suivi")
}
