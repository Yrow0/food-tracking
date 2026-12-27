import { num, slug } from "./food"
import { ideas } from "./ideas"
import { macroOf, NOTHING, perPerson, sum, times, type Macro } from "./nutrition"
import type { Sprite } from "./sprites"
import { addOps, commit, dropLinked, iso, scaled, dayAt, view, weekDay } from "./store"
import type { Idea, Op, Profile, Recipe } from "./types"

/* ---------- Aliments du questionnaire ---------- */
type Food = { id: string; label: string; sprite: Sprite; has: RegExp; not?: RegExp }
const w = (s: string) => new RegExp("-(" + s.split("|").map(slug).join("|") + ")-")
export const FOODS: Food[] = [
  { id: "poulet", label: "Poulet", sprite: "chicken", has: w("poulet") },
  { id: "dinde", label: "Dinde", sprite: "chicken", has: w("dinde") },
  { id: "boeuf", label: "Bœuf", sprite: "steak", has: w("boeuf|steak|bavette|rumsteack|faux-filet|entrecote|paleron|bresaola|tomahawk|macreuse|corned") },
  { id: "porc", label: "Porc", sprite: "steak", has: w("porc|cochon|lard|lardon|jambon|chorizo|bacon|pancetta|coppa|speck|prosciutto|spianata|mortadelle|porchetta|saucisse|saucisson|chipolata|diot|boudin|andouillette|rillette|rillon|poitrine-fumee|figatelli|guanciale|saindoux|crepine"), not: w("dinde|volaille") },
  { id: "saumon", label: "Saumon", sprite: "fish", has: w("saumon") },
  { id: "thon", label: "Thon", sprite: "fish", has: w("thon") },
  { id: "poisson", label: "Poisson blanc", sprite: "fish", has: w("cabillaud|colin|merlu|poisson|bar|daurade|dorade|sole|lieu|lotte|turbot|mulet|saint-pierre|st-pierre|rascasse|fletan|seriole"), not: w("sauce") },
  { id: "crevette", label: "Crevettes", sprite: "fish", has: w("crevette|gambas|langoustine") },
  { id: "oeuf", label: "Œufs", sprite: "egg", has: w("oeuf") },
  { id: "tofu", label: "Tofu", sprite: "butter", has: w("tofu") },
  { id: "legsec", label: "Lentilles, pois chiches", sprite: "beans", has: w("lentille|poi-chiche|houmou|haricot-rouge|haricot-blanc|haricot-noir|edamame|feve|fevette|falafel"), not: w("tonka") },
  { id: "riz", label: "Riz", sprite: "rice", has: w("riz") },
  { id: "pates", label: "Pâtes", sprite: "pasta", has: w("pate|spaghetti|penne|tagliatelle|nouille|linguine|fettuccine|macaroni|pappardelle|lasagne|radiatori|fregola|gnocchi|raviole|ravioli|crozet|udon|ramen|soba"), not: w("a-tartiner|d-amande|de-curry") },
  { id: "pain", label: "Pain, tortillas", sprite: "bread", has: w("pain|baguette|tortilla|wrap|bun|brioche|bagel|pita|piadina|fougasse|shokupan|crouton|naan") },
  { id: "quinoa", label: "Quinoa, semoule", sprite: "rice", has: w("quinoa|semoule|boulgour") },
  { id: "avoine", label: "Avoine, granola", sprite: "oats", has: w("avoine|granola|muesli") },
  { id: "patate", label: "Pommes de terre", sprite: "potato", has: w("pomme-de-terre") },
  { id: "douce", label: "Patate douce", sprite: "potato", has: w("patate-douce") },
  { id: "lait", label: "Lait", sprite: "milk", has: w("lait"), not: w("coco|soja|amande") },
  { id: "yaourt", label: "Yaourt, skyr", sprite: "yogurt", has: w("yaourt|skyr|cottage-cheese") },
  { id: "fromage", label: "Fromage", sprite: "cheese", has: w("fromage|parmesan|parmigiano|pecorino|emmental|mozzarella|mozza|feta|chevre|gruyere|comte|cottage-cheese|ricotta|mascarpone|burrata|burratina|halloumi|cheddar|camembert|brie|reblochon|raclette|tomme|morbier|maroille|munster|ossau|roquefort|gorgonzola|bleu|boursin|philadelphia|cream-cheese|st-moret|saint-moret|brousse|faisselle|crescenza|scamorza|scarmoza|taleggio|beaufort|cantal|vacherin|rocamadour|cheese") },
  { id: "whey", label: "Whey", sprite: "bag", has: w("whey") },
  { id: "brocoli", label: "Brocoli", sprite: "broccoli", has: w("brocoli") },
  { id: "carotte", label: "Carottes", sprite: "carrot", has: w("carotte") },
  { id: "courgette", label: "Courgettes", sprite: "cucumber", has: w("courgette") },
  { id: "tomate", label: "Tomates", sprite: "tomato", has: w("tomate|passata") },
  { id: "champignon", label: "Champignons", sprite: "mushroom", has: w("champignon|cepe|girolle|pleurote|shiitake|shitake|chanterelle|morille") },
  { id: "vert", label: "Salade, épinards", sprite: "leaf", has: w("salade|epinard|laitue|roquette|batavia|romaine|sucrine|mesclun") },
  { id: "avocat", label: "Avocat", sprite: "avocado", has: w("avocat") },
  { id: "banane", label: "Banane", sprite: "banana", has: w("banane") },
  { id: "rouges", label: "Fruits rouges", sprite: "apple", has: w("fruit-rouge|fraise|framboise|myrtille") },
  { id: "noix", label: "Cacahuètes, amandes", sprite: "sweet", has: w("cacahuete|arachide|amande|noix|noisette|pistache|pignon|pecan|cajou|praline"), not: w("jacque|muscade|coco|veau|beurre") },
]
const MEAT = w("poulet|dinde|volaille|pintade|caille|pigeon|lapin|canard|canette|magret|foie|gesier|veau|agneau|viande|kebab|merguez|chevreuil|cerf|sanglier|saumon|thon|truite|sardine|maquereau|anchoi|anchoiade|hareng|bonite|katsuobushi|dashi|tarama|caviar|poutargue|jacque|petoncle|moule|coque|palourde|huitre|couteau|coquillage|homard|crabe|tourteau|calamar|poulpe|polipo|encornet|seiche|sepion|lisette|surimi|escargot|bisque|fumet|nuoc|worcestershire|gelatine|marshmallow|guimauve|os|filet-mignon|escalope|travers|ventreche|selle|graisse|fond|consomme|bouillon-de-boeuf|bouillon-de-poule|fruit-de-mer")
const meaty = (t: string) => MEAT.test(t) || ["boeuf", "porc", "poisson", "crevette"].some((f) => hasFood(f, t)) || w("sauce-poisson").test(t)
export const DIETS: { id: string; label: string; test: (t: string) => boolean }[] = [
  { id: "vege", label: "Végétarien", test: (t) => meaty(t) && !w("fond-d-artichaut|bouillon-de-legume").test(t) },
  { id: "porc", label: "Sans porc", test: (t) => hasFood("porc", t) || w("gelatine|viande-hachee|charcuterie").test(t) },
  { id: "lactose", label: "Sans lactose", test: (t) => w("yaourt|skyr|whey|pesto|granola|brioche|bun|feuilletage|pate-feuilletee|pate-brisee|pate-sablee|biscuit|speculoo|chocolat|couverture|praline|sauce-hollandaise|glace").test(t) || hasFood("fromage", t) || (w("lait|beurre|creme").test(t) && !w("coco|cacahuete|soja|amande").test(t)) },
  { id: "gluten", label: "Sans gluten", test: (t) => hasFood("pates", t) || hasFood("pain", t) || hasFood("avoine", t) || w("semoule|boulgour|sauce-soja|soja-sauce|sauce-teriyaki|sauce-hoisin|sauce-yakitori|sauce-tonkatsu|bouillon|fond|bisque|gnocchi|chapelure|panko|panure|brick|feuilletage|paton|biscuit|speculoo|cantucci|genoise|ble|epeautre|farro|orge|seigle|biere|miso|gressin|corn-flake|falafel|kebab|galette-ble|pizza|burger|sandwich|tarte|hot-dog|crepe").test(t) || (w("farine").test(t) && !w("mais|riz").test(t)) },
]
function hasFood(id: string, t: string) { const f = FOODS.find((x) => x.id === id)!; return f.has.test(t) && !f.not?.test(t) }

const texts = (r: Recipe) => (r.ingredients ?? []).map((i) => "-" + slug(String(i.name)) + "-")
/* Le nom d'une idée compte aussi : « Pita au poulet » n'écrit pas toujours la pita dans ses ingrédients. */
const clues = (r: Recipe) => ("auto" in r ? [...texts(r), "-" + slug(r.name) + "-"] : texts(r))
export const isVege = (r: Recipe) => !clues(r).some(DIETS[0].test)
export function allowed(r: Recipe, p: Profile) {
  const other = p.other.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean).map((x) => "-" + slug(x) + "-")
  return (!p.minutes || num(r.minutes) <= p.minutes) &&
    !clues(r).some((t) => p.no.some((id) => hasFood(id, t)) || p.diets.some((d) => DIETS.find((x) => x.id === d)?.test(t)) || other.some((x) => t.includes(x)))
}

/* ---------- Menu ---------- */
export type MenuMeal = { day: number; meal: string; id: string; k: number }
export type Kind = "main" | "matin" | "aprem"
const KIND_CATS: Record<Kind, string[]> = { main: ["Plat", "Entrée et soupe", "Salade et légumes"], matin: ["Petit déjeuner"], aprem: ["En-cas"] }
export const kindOf = (meal: string): Kind => (meal === "matin" || meal === "aprem" ? meal : "main")
const SHARE: Record<string, number> = { matin: 0.25, midi: 0.32, aprem: 0.13, soir: 0.3 }
/* Une portion peut varier de la moitié au double, pas plus. */
const K_MIN = 0.5, K_MAX = 2

export const recipeOf = (id: string) => view("recipes").get(id) ?? ideas().get(id)
const share = (p: Profile, meal: string) => SHARE[meal] / p.meals.reduce((a, m) => a + SHARE[m], 0)

/** Recettes possibles, les mieux notées d'abord. Un même plat enregistré et proposé ne compte qu'une fois. */
export function candidates(p: Profile, kind: Kind): string[] {
  const slots = p.meals.filter((m) => kindOf(m) === kind)
  if (!slots.length) return []
  const target = (p.kcal * slots.reduce((a, m) => a + share(p, m), 0)) / slots.length
  const all = [...view("recipes"), ...[...ideas()].filter(([id, r]) => r.auto && !view("recipes").has(id))]
  return all.filter(([, r]) => KIND_CATS[kind].includes(r.cat) && allowed(r, p)).map(([id, r]) => {
    const kcal = perPerson(r).kcal, t = texts(r)
    const liked = p.yes.filter((f) => t.some((x) => hasFood(f, x))).length
    const stretch = kcal > 50 ? Math.abs(Math.log(target / kcal)) : 5
    return { id, s: Math.min(liked, 4) * 1.2 - stretch * 2.5 + (id.startsWith("mes-") ? 0.8 : 0) + (r.fav ? 1 : 0) + Math.random() * 1.5 }
  }).sort((a, b) => b.s - a.s).map((x) => x.id)
}

const mainFood = (id: string) => { const t = texts(recipeOf(id)!); return FOODS.slice(0, 11).find((f) => t.some((x) => hasFood(f.id, x)))?.id ?? id }
function choose(list: string[], n: number) {
  const out: string[] = [], seen = new Map<string, number>()
  // d'abord des plats aux protéines variées, puis le reste
  for (let max = 1; out.length < Math.min(n, list.length); max++)
    for (const id of list) {
      if (out.length >= n) break
      const f = mainFood(id)
      if (!out.includes(id) && (seen.get(f) ?? 0) < max) { out.push(id); seen.set(f, (seen.get(f) ?? 0) + 1) }
    }
  return out
}
export const wanted = (p: Profile, kind: Kind) => (kind === "main" ? p.dishes : kind === "matin" ? p.breakfasts : p.snacks)

export function buildMenu(p: Profile): MenuMeal[] {
  const out: MenuMeal[] = []
  for (const kind of ["matin", "main", "aprem"] as Kind[]) {
    const slots = p.meals.filter((m) => kindOf(m) === kind)
    const picks = choose(candidates(p, kind), Math.min(wanted(p, kind), slots.length * 7))
    if (!picks.length) continue
    // avec un nombre pair de plats, on décale un jour sur deux pour ne pas figer midi et soir
    for (let day = 0; day < 7; day++) slots.forEach((meal, s) => {
      const i = day * slots.length + s
      const turn = slots.length > 1 && picks.length > 2 && picks.length % slots.length === 0 ? Math.floor(i / picks.length) : 0
      out.push({ day, meal, id: picks[(i + turn) % picks.length], k: 1 })
    })
  }
  return portion(p, out)
}
/** Ajuste les portions de chaque jour pour approcher l'objectif. */
export function portion(p: Profile, menu: MenuMeal[]): MenuMeal[] {
  const clamp = (k: number) => Math.min(K_MAX, Math.max(K_MIN, k))
  const kcal = (id: string) => Math.max(1, perPerson(recipeOf(id)!).kcal)
  return Array.from({ length: 7 }, (_, d) => {
    let day = menu.filter((m) => m.day === d).map((m) => ({ ...m, k: clamp((p.kcal * share(p, m.meal)) / kcal(m.id)) }))
    for (let n = 0; n < 6; n++) {
      const gap = p.kcal - day.reduce((a, m) => a + m.k * kcal(m.id), 0)
      const free = day.filter((m) => (gap > 0 ? m.k < K_MAX : m.k > K_MIN)), base = free.reduce((a, m) => a + m.k * kcal(m.id), 0)
      if (Math.abs(gap) < 20 || !base) break
      day = day.map((m) => (free.includes(m) ? { ...m, k: clamp(m.k * (1 + gap / base)) } : m))
    }
    return day.map((m) => ({ ...m, k: Math.round(m.k * 20) / 20 }))
  }).flat()
}
export const mealMacro = (id: string, k: number): Macro => { const r = recipeOf(id); return r ? sum(scaled(r, 1, undefined, k).map(macroOf)) : NOTHING }
export function average(menu: MenuMeal[]): Macro { return times(sum(menu.map((m) => mealMacro(m.id, m.k))), 1 / 7) }

/** Remplace un plat partout dans le menu par un autre qui convient. */
export function swap(p: Profile, menu: MenuMeal[], id: string): MenuMeal[] | null {
  const kind = kindOf(menu.find((m) => m.id === id)!.meal), used = new Set(menu.map((m) => m.id))
  const free = candidates(p, kind).filter((x) => !used.has(x))
  if (!free.length) return null
  const next = free[Math.floor(Math.random() * Math.min(4, free.length))]
  return portion(p, menu.map((m) => (m.id === id ? { ...m, id: next } : m)))
}

/* ---------- Enregistrement ---------- */
/** Une idée telle qu'elle entre dans « Mes recettes ». */
const plain = ({ auto, level, chef, url, ...r }: Idea): Recipe => ({ ...r, fav: false })
/** Copie une idée dans « Mes recettes » si elle n'y est pas encore. */
export const keep = (id: string) => view("recipes").has(id) || (ideas().has(id) && commit([["recipes", id, plain(ideas().get(id)!)]], "Ajoutée à tes recettes"))
const slotsOf = (menu: MenuMeal[], off: number) => {
  const today = iso(dayAt(0))
  return menu.map((m) => ({ ...m, date: iso(weekDay(off, m.day)) })).filter((m) => m.date >= today).map((m) => ({ ...m, slot: m.date + "_" + m.meal }))
}
export const replaced = (menu: MenuMeal[], off: number) => slotsOf(menu, off).filter((m) => view("plan").has(m.slot)).length

/** Une seule opération : recettes utilisées, repas de la semaine et liste de courses. Annulable d'un coup. */
export function saveMenu(p: Profile, menu: MenuMeal[], off: number) {
  const slots = slotsOf(menu, off), plan = view("plan"), ops: Op[] = []
  for (const id of new Set(slots.map((m) => m.id))) if (!view("recipes").has(id)) ops.push(["recipes", id, plain(ideas().get(id)!)])
  for (const m of slots) ops.push(["plan", m.slot, { date: m.date, recipeId: m.id, name: recipeOf(m.id)!.name, servings: p.persons, portion: m.k, listed: true }])
  const base = dropLinked(slots.filter((m) => plan.get(m.slot)?.listed).map((m) => m.slot))
  const items = new Map(base.ops.map((o) => [o[1], o]))
  for (const o of addOps(slots.flatMap((m) => scaled(recipeOf(m.id)!, p.persons, m.slot, m.k)), base.items)) items.set(o[1], o)
  return commit([...ops, ...items.values()], `Menu prêt : ${slots.length} repas et leur liste de courses`)
}
