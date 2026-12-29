import { deleteDoc, documentId, getDocs, onSnapshot, query, serverTimestamp, where, writeBatch, type DocumentData, type Timestamp } from "firebase/firestore"
import { useSyncExternalStore } from "react"
import { toast } from "sonner"
import { db } from "./firebase"
import { AISLES, guessAisle, num, slug } from "./food"
import { migrate, oldRefs } from "./migrate"
import { fromProfile, fromRow, fullId, OWNED, profileRef, ref, table, toProfile, toRow, type Owned } from "./schema"
import type { Col, Collections, Ingredient, Item, Meal, Op, Recipe } from "./types"

/* Copie des données de la personne connectée. */
const COLS: Col[] = ["recipes", "items", "plan", "settings", "log"]
const raw = Object.fromEntries(COLS.map((c) => [c, new Map()])) as { [C in Col]: Map<string, Collections[C]> }
/* seen : lu au moins sur l'appareil ; live : confirmé par le serveur. */
const seen = new Set<Col>(), live = new Set<Col>()
let uid = "", dead = "", late = false
const mine = (c: Owned) => query(table(c), where("ownerId", "==", uid))
/* Date de création de chaque document, à conserver quand on le réécrit. */
const born = new Map<string, Timestamp>()

let version = 0
const listeners = new Set<() => void>()
const emit = () => { version++; listeners.forEach((l) => l()) }
export const useStore = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => version)

export const view = <C extends Col>(c: C): Map<string, Collections[C]> => raw[c]
/* Hors connexion, la copie de l'appareil suffit si elle est complète, ce que montre la présence du profil. */
export const ready = () => live.size === COLS.length || (seen.size === COLS.length && raw.settings.has("profile"))
export const status = () =>
  dead || (!navigator.onLine ? (ready() ? "Hors connexion. Tes changements sont gardés sur cet appareil et partiront au retour du réseau." : "Pas de connexion. Tes données s’afficheront au retour du réseau.")
    : ready() ? "" : late ? "Tes données tardent à arriver. Vérifie ta connexion, la page continue d’essayer." : "Chargement de tes données…")

/* Firestore accepte 500 écritures par lot. */
async function write(ops: Op[]) {
  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db)
    for (const [c, id, data] of ops.slice(i, i + 400)) {
      if (c === "settings") {
        const fields = { ...toProfile(id, data), createdAt: born.get(uid) ?? serverTimestamp(), updatedAt: serverTimestamp() }
        batch.set(profileRef(uid), fields, { mergeFields: Object.keys(fields) })
      } else data ? batch.set(ref(uid, c, id), toRow(uid, c, id, data, born.get(ref(uid, c, id).path))) : batch.delete(ref(uid, c, id))
    }
    await batch.commit()
  }
}
/* Garde-fou : un défaut qui enregistrerait en boucle s'arrête ici, avant d'épuiser le quota de la base. */
const PER_MINUTE = 150
let recent: number[] = []
function tooMany() {
  const now = Date.now()
  recent = recent.filter((t) => now - t < 60_000)
  return recent.length >= PER_MINUTE || (recent.push(now), false)
}
export function commit(ops: Op[], message?: string, undo = true): boolean {
  if (!ready() || dead) { toast.error(dead || "Tes données ne sont pas encore chargées. Réessaie dans un instant."); return false }
  if (tooMany()) { toast.error("Trop de changements d’un coup. Attends une minute, puis réessaie.", { id: "limite" }); return false }
  const back = ops.map(([c, id]) => [c, id, raw[c].get(id) ?? null] as Op)
  const clean = JSON.parse(JSON.stringify(ops)) as Op[] // Firestore refuse les champs undefined
  // Affiché tout de suite ; Firestore renvoie ensuite l'état exact, ou l'ancien en cas de refus.
  for (const [c, id, data] of clean) {
    const m = new Map<string, object>(raw[c])
    data ? m.set(id, data) : m.delete(id)
    ;(raw as Record<Col, Map<string, object>>)[c] = m
  }
  emit()
  write(clean).catch(() => toast.error("Cette modification n’a pas pu être enregistrée."))
  if (message) toast(message, undo ? { action: { label: "Annuler", onClick: () => commit(back) } } : undefined)
  return true
}

/* Les repas plus anciens restent enregistrés, mais ne sont plus relus à chaque ouverture. */
export const WEEKS_BACK = 8
export async function connect(user: string) {
  if (uid) return
  uid = user
  const timer = setTimeout(() => { late = true; emit() }, 10000)
  addEventListener("online", emit)
  addEventListener("offline", emit)
  const fail = () => { clearTimeout(timer); dead = "La connexion à tes données a été coupée. Recharge la page."; emit() }
  for (let wait = 3000; ; wait = Math.min(wait * 2, 60_000)) {
    try { await migrate(uid); break } catch (e) {
      if ((e as { code?: string }).code !== "unavailable") return fail()
      await new Promise((r) => setTimeout(r, wait))
    }
  }
  const arrived = (c: Col, fromCache: boolean) => {
    seen.add(c)
    if (!fromCache) live.add(c)
    if (ready()) { clearTimeout(timer); late = false }
    emit()
  }
  const keep = (key: string, d: DocumentData | undefined) => { if (d?.createdAt) born.set(key, d.createdAt) }
  onSnapshot(profileRef(uid), { includeMetadataChanges: true }, (d) => {
    keep(uid, d.data())
    raw.settings = fromProfile(d.data())
    arrived("settings", d.metadata.fromCache)
  }, fail)
  for (const c of OWNED) {
    // Filtrer sur l'identifiant, qui contient la date, évite de devoir créer un index.
    const source = c === "plan" || c === "log" ? query(mine(c), where(documentId(), ">=", fullId(uid, iso(weekDay(-WEEKS_BACK, 0))))) : mine(c)
    onSnapshot(source, { includeMetadataChanges: true }, (s) => {
      ;(raw as Record<Col, Map<string, unknown>>)[c] = new Map(s.docs.map((d) => { keep(d.ref.path, d.data()); return fromRow(uid, c, d.id, d.data()) }))
      arrived(c, s.metadata.fromCache)
    }, fail)
  }
}

/* ---------- Sauvegarde et transfert ---------- */
export async function exportAll() {
  const out: Record<string, unknown> = { courses: 1, settings: Object.fromEntries(raw.settings) }
  for (const c of OWNED) out[c] = Object.fromEntries((await getDocs(mine(c))).docs.map((d) => fromRow(uid, c, d.id, d.data())))
  return JSON.stringify(out, null, 1)
}
/** Ajoute le contenu d'une sauvegarde ; un élément du même nom est remplacé. */
export function importAll(text: string): boolean {
  const isMap = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x)
  let data: unknown
  try { data = JSON.parse(text) } catch { /* traité juste après */ }
  const ops = isMap(data) && data.courses === 1
    ? COLS.flatMap((c) => { const m = (data as Record<string, unknown>)[c]; return isMap(m) ? Object.entries(m).filter(([id, d]) => id && !id.includes("/") && isMap(d)).map(([id, d]) => [c, id, d] as unknown as Op) : [] })
    : []
  if (!ops.length) throw new Error("Ce fichier n’est pas une sauvegarde de l’application.")
  const n = ops.filter(([c]) => c === "recipes").length, m = ops.filter(([c]) => c === "plan").length
  return commit(ops, `Importé : ${n} ${n > 1 ? "recettes" : "recette"} et ${m} repas`)
}
export async function deleteAll() {
  const own = (await Promise.all(OWNED.map((c) => getDocs(mine(c))))).flatMap((s) => s.docs.map((d) => d.ref))
  await Promise.all([...own, ...(await oldRefs(uid)), profileRef(uid)].map((r) => deleteDoc(r)))
}

/* ---------- Règles métier ---------- */
export type Sourced = Ingredient & { key?: string }
export type ShopSource = { id: string; n: number; key: string; k?: number }

const ownAisles = () => view("settings").get("aisles")?.map
export const aisleOf = (name: string) => guessAisle(name, ownAisles())
export const shelf = (i: Item) => (AISLES.includes(i.aisle) ? i.aisle : "Autres")
export const itemId = (i: { name: string; unit: string }) => slug(i.name) + "~" + (i.unit ? slug(i.unit) : "u")
export const persons = () => num(view("settings").get("app")?.servings) || 2
export const setPersons = (n: number) => commit([["settings", "app", { ...view("settings").get("app"), servings: n }]])

export function total(i: Item) {
  const v = Object.values(i.parts ?? {}).filter((x) => x !== null)
  return v.length ? v.reduce<number>((a, b) => a + num(b), 0) : null
}
/** L'eau du robinet ne s'achète pas. */
const tap = (i: Ingredient) => slug(i.name) === "eau"
export function addOps(list: Sourced[], items = view("items")): Op[] {
  const out = new Map<string, Item>()
  for (const i of list) {
    if (i.key !== undefined && tap(i)) continue
    const id = itemId(i), old = out.get(id) ?? items.get(id), key = i.key ?? "m"
    const parts = !old || old.done ? {} : { ...old.parts }
    parts[key] = i.qty === null || i.qty === undefined ? (parts[key] ?? null) : num(parts[key]) + num(i.qty)
    out.set(id, { name: old?.name ?? i.name, unit: i.unit || "", aisle: old?.aisle ?? i.aisle ?? aisleOf(i.name), done: false, parts })
  }
  return [...out].map(([id, d]) => ["items", id, d])
}
const linked = (slot: string) => [...view("items")].filter(([, i]) => !i.done && i.parts && slot in i.parts)

/** Retire de la liste ce que ces repas y avaient mis. Rend aussi la liste obtenue, pour enchaîner un ajout. */
export function dropLinked(slots: string[]): { ops: Op[]; items: Map<string, Item> } {
  const items = new Map(view("items")), ops: Op[] = [], gone = new Set(slots)
  if (gone.size) for (const [id, i] of view("items")) {
    if (i.done || !Object.keys(i.parts ?? {}).some((k) => gone.has(k))) continue
    const parts = Object.fromEntries(Object.entries(i.parts).filter(([k]) => !gone.has(k)))
    const next = Object.keys(parts).length ? { ...i, parts } : null
    if (next) items.set(id, next)
    else items.delete(id)
    ops.push(["items", id, next])
  }
  return { ops, items }
}
/** Change un repas ; s'il était déjà dans les courses, ses ingrédients en sortent. */
export function setMeal(slot: string, meal: Meal | null, message: string) {
  const { ops } = dropLinked(view("plan").get(slot)?.listed ? [slot] : [])
  return commit([...ops, ["plan", slot, meal]], message)
}
export function setMealServings(slot: string, n: number) {
  const m = view("plan").get(slot)
  if (!m || n === m.servings) return
  const k = n / (num(m.servings) || 1)
  commit([["plan", slot, { ...m, servings: n }],
    ...(m.listed ? linked(slot).map(([id, i]): Op => ["items", id, { ...i, parts: { ...i.parts, [slot]: i.parts[slot] === null ? null : num(i.parts[slot]) * k } }]) : [])])
}
/** `k` : taille de la portion choisie par le menu. Les pièces restent alors à la demie près. */
export const scaled = (r: Recipe, n: number, key?: string, k = 1): Sourced[] =>
  (r.ingredients ?? []).map((i) => {
    const one = (num(i.qty) * k) / (num(r.servings) || 1), whole = !i.unit || i.unit === "tranche" || i.unit === "gousse"
    return { name: String(i.name), unit: i.unit || "", aisle: i.aisle, section: i.section, qty: i.qty === null || i.qty === undefined ? null : n * (k !== 1 && whole ? Math.max(0.5, Math.round(one * 2) / 2) : one), key }
  })
export const sortedRecipes = () =>
  [...view("recipes")].sort(([, a], [, b]) => Number(!!b.fav) - Number(!!a.fav) || String(a.name).localeCompare(String(b.name), "fr"))

export type ShopLine = Ingredient & { id: string; all: Sourced[] }
export function shopLines(src: ShopSource[]): ShopLine[] {
  const m = new Map<string, ShopLine>()
  for (const x of src) {
    const r = view("recipes").get(x.id)
    if (r) for (const i of scaled(r, x.n, x.key, x.k)) {
      if (tap(i)) continue
      const id = itemId(i), o = m.get(id) ?? { id, name: i.name, unit: i.unit, qty: null, all: [] }
      o.all.push(i)
      if (i.qty !== null) o.qty = num(o.qty) + i.qty
      m.set(id, o)
    }
  }
  return [...m.values()].sort((a, b) => AISLES.indexOf(aisleOf(a.name)) - AISLES.indexOf(aisleOf(b.name)) || a.name.localeCompare(b.name, "fr"))
}

/* ---------- Dates ---------- */
export const MEALS = [["matin", "Matin"], ["midi", "Midi"], ["aprem", "Après-midi"], ["soir", "Soir"]] as const
export function dayAt(n: number) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d }
/** Jour n (0 = lundi) de la semaine située `off` semaines après celle-ci. */
export const weekDay = (off: number, n: number) => dayAt(off * 7 + n - ((new Date().getDay() + 6) % 7))
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
export const frDate = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("fr-FR", o)
export function slotName(slot: string) {
  const [date, meal] = slot.split("_"), [y, m, d] = date.split("-").map(Number)
  return frDate(new Date(y, m - 1, d, 12), { weekday: "long", day: "numeric", month: "long" }) + ", " + (MEALS.find(([m]) => m === meal)?.[1] ?? meal).toLowerCase()
}
/** Repas à venir de la semaine affichée dont les ingrédients ne sont pas encore dans les courses. */
export function toShop(off: number): ShopSource[] {
  const out: ShopSource[] = []
  const today = iso(dayAt(0))
  for (let n = 0; n < 7; n++) for (const [m] of MEALS) {
    const day = iso(weekDay(off, n)), key = day + "_" + m, p = view("plan").get(key)
    if (day >= today && p?.recipeId && !p.listed && view("recipes").has(p.recipeId)) out.push({ id: p.recipeId, n: num(p.servings) || 1, key, k: num(p.portion) || 1 })
  }
  return out
}
