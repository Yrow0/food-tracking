import { useSyncExternalStore } from "react"
import { BANK } from "./bank"
import metroUrl from "./metro.json?url"
import type { Idea } from "./types"

/* Idées de recettes : celles de l'application, puis celles des chefs METRO France.
   Fichier produit par scripts/metro.mjs, chargé à part pour ne pas ralentir l'ouverture. */
type Row = Omit<Idea, "ingredients" | "auto"> & { id: string; auto: 0 | 1; ingredients: [string, number | null, string, string?][] }
export const SOURCE = { name: "METRO France, Recettes de chefs", url: "https://www.data.gouv.fr/datasets/recettes-de-chefs-pour-professionnels", licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/deed.fr" }

let all = new Map<string, Idea>([...BANK].map(([id, r]) => [id, { ...r, auto: true }])), state: "" | "wait" | "ok" | "fail" = ""
const listeners = new Set<() => void>()
const set = (s: typeof state) => { state = s; listeners.forEach((l) => l()) }

export const ideas = () => all
export const useIdeas = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state)
export async function loadIdeas() {
  if (state === "wait" || state === "ok") return
  set("wait")
  try {
    const r = await fetch(metroUrl)
    if (!r.ok) throw new Error(String(r.status))
    const rows = (await r.json()) as Row[]
    rows.sort((a, b) => b.auto - a.auto) // les plats courants d'abord
    all = new Map([...all, ...rows.map(({ id, auto, ingredients, ...x }): [string, Idea] =>
      [id, { ...x, auto: !!auto, ingredients: ingredients.map(([name, qty, unit, section]) => ({ name, qty, unit, ...(section && { section }) })) }])])
    set("ok")
  } catch { set("fail") }
}
/** L'origine d'une recette, même une fois copiée dans « Mes recettes » : son identifiant la garde. */
export const origin = (id: string) => (id.startsWith("metro-") ? all.get(id) ?? ({} as Partial<Idea>) : null)
