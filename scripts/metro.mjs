/* Convertit le jeu de données « Recettes de chefs » de METRO France en un fichier léger pour l'application.
   Usage : node scripts/metro.mjs metro-chef-recipes.json [--audit]
   Source : https://www.data.gouv.fr/datasets/recettes-de-chefs-pour-professionnels */
import fs from "node:fs"
import { createServer } from "vite"

const [src, audit] = process.argv.slice(2)
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" })
const { toBase, toNumber, parseLine, slug, guessAisle } = await vite.ssrLoadModule("/src/lib/food.ts")
const { estimate, perPerson } = await vite.ssrLoadModule("/src/lib/nutrition.ts")

/* ---------- Quantités ---------- */
const UNITS = [
  ["c. à s.", "c\\.? ?à ?\\.?s\\.?|c\\.?a\\.?s\\.?|cuil(?:l[eè]re)?\\.? ?à soupe(?: rase)?|cuiller[eé]e|cuill[eè]re|tbsp"], ["c. à c.", "c\\.? ?à ?\\.?c\\.?|c\\.?a\\.?c\\.?|cuil(?:l[eè]re)?\\.? ?à caf[eé]"],
  ["kg", "kg"], ["g", "gr|g"], ["cl", "cl"], ["dl", "dl"], ["ml", "ml"], ["l", "litres?|l"],
  ["pincée", "pinc[eé]es?(?: de chaque)?|pointes?(?: de couteau)?|traits?|dash"], ["gousse", "(?:petites? )?gousses?"], ["tranche", "(?:petites? |grandes? )?tranches?(?: fines| extra-fines)?|slice"],
  ["botte", "demi-botte|bottes?|bouquets?|bqt|poign[eé]es?"], ["boîte", "bo[iî]tes?(?: \\d/\\d)?"], ["sachet", "sachets?"], ["paquet", "paquets?|pqt|barquettes?"], ["pot", "pots?"], ["bouteille", "bouteilles?"],
  ["", "pi[eè]ces?|pces?|pcs?|p|gros"],
].map(([u, r]) => [u, new RegExp(`^(?:${r})(?![a-zà-ÿ])\\.?\\s*(?:de\\s*$)?`, "i")])
const OTHER = { feuille: "feuille", feuilles: "feuilles", branche: "branche", branches: "branches", brin: "brin", brins: "brins", zeste: "zeste", zestes: "zestes", tige: "tige", tiges: "tiges", tête: "tête", têtes: "têtes", filet: "filet", filets: "filets", rondelle: "rondelle", rondelles: "rondelles", bâton: "bâton", bâtons: "bâtons", noix: "noix", jus: "jus", jaune: "jaune", blancs: "blancs", bulbes: "bulbes", escalopes: "escalopes", cuisse: "cuisse", quartier: "quartier", quartiers: "quartiers", billes: "billes", boule: "boule" }
const NUM = "(\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?|[½¼¾])"
const of = (word, name) => word + (/^[aeiouyhœàâéèêîô]/i.test(name) ? " d’" : " de ") + name
const lower = (s) => (/^.[A-ZÀ-Ý]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1))

/* « oignons émincés » et « oignons » doivent se rejoindre dans la liste de courses : la coupe est dite dans les étapes. */
const PREP = /[ ,]+(?:finement|émincée?s?|ciselée?s?|pelée?s?|épluchée?s?|écrasée?s?|lavée?s?|égouttée?s?|et|entiers?|entières|râpée?s?(?: en julienne)?|en dés|en poudre fine|frais|fraîches?|fraiches?|extra[- ]vierge|vierge extra(?: italienne| bio)?|vierge|bio|en rouleau|doux en rouleau|premium)$/i
const plainName = (n) => { let a = n, b; while ((b = a.replace(PREP, "")) !== a && b.length > 2) a = b; return a.replace(/^(ail|persil|échalotes?|coriandre|basilic|ciboulette|oignons?) hachée?s?$/i, "$1").replace(/^beurre (?:doux|sec)$/i, "beurre").replace(/^(fromage|vache|levure|pâtes?)$/i, n) }
function ingredient(quantity, label, servings) {
  let name = lower(label.replace(/\s+/g, " ").replace(/\bmetro (chef|premium|professional)\b/gi, "").replace(/^(de |d['’])/i, "").replace(/\((?:pm|qs)\)/gi, "").replace(/\s+/g, " ").trim().replace(/^-\s*/, "").replace(/[\s,;:.]+$/, "")).replace(/'/g, "’").replace(/echalott?e/gi, "échalote").replace(/échalotte/gi, "échalote").replace(/^conté/i, "comté").replace(/^émentine/i, "clémentine").replace(/\boe?ufs?\b/g, (x) => x.replace("oe", "œ")).replace(/^mozz?a(rella|risella)?(?![a-z])/i, (x) => (/risella/i.test(x) ? x : "mozzarella")).replace(/pleurotte/g, "pleurote").replace(/shii-také/g, "shiitaké").replace(/huilde/g, "huile").replace(/^epinard/, "épinard").replace(/^huile olive/, "huile d’olive")
  name = plainName(name).replace(/oeuf/g, "œuf").replace(/Oeuf/g, "Œuf")
  let s = (quantity ?? "").trim().replace(/^½\s*l$/i, "½ l").replace(/^(\d+)\s*demi\b/i, "½").replace(/^½-/, "½ ")
  if (/^sel\b/.test(name)) return { name, qty: null, unit: "" }
  const none = { name, qty: null, unit: "" }
  if (!s) {
    const p = /^(½|¼|¾|\d)/.test(name) ? parseLine(name) : null
    return p && p.qty !== null && p.qty < 2000 ? { ...p, name: lower(p.name.replace(/^gousse (de |d’)?/i, "")) } : none
  }
  if (/%/.test(s) || /^(q|pm|quelques)/i.test(s)) return none
  if (/^poignée/i.test(s)) return { name, qty: 1, unit: "botte" }
  let m = s.match(new RegExp(`^${NUM}\\s*(?:x|pi[eè]ces? de|morceaux de)\\s*${NUM}(?:\\s*à\\s*${NUM})?\\s*(kg|g|cl|ml)$`, "i"))
  if (m) { const a = toNumber(m[2]), b = m[3] ? toNumber(m[3]) : a, [q, unit] = toBase(toNumber(m[1]) * (a + b) / 2, m[4].toLowerCase()); return { name, qty: q, unit } }
  const each = /(?:\/p|p\/p|\/sandwich)$/i.test(s)
  s = s.replace(/\s*(?:p\/p|\/p|\/sandwich)$/i, "").replace(/ réduit à.*/i, "").replace(/^(\d+)\s*\+\s*(\d+)$/, (_, a, b) => +a + +b)
  m = s.match(new RegExp(`^${NUM}\\s*(?:(?:à|-|/)\\s*${NUM}\\s*)?(?:de\\s+)?(.*)$`, "i"))
  if (!m) return none
  let qty = toNumber(m[1].replace(/\s/g, "")) * (each ? servings : 1), rest = m[3].trim()
  if (m[2]) qty = (qty + toNumber(m[2])) / 2
  if (!rest) return { name, qty, unit: "" }
  const u = UNITS.find(([, r]) => r.test(rest) && !rest.replace(r, "").replace(/\d+cl/, "").trim())
  if (u) { const [q, unit] = u[0] === "dl" ? [qty * 100, "ml"] : toBase(qty, u[0]); return { name: unit === "gousse" ? name.replace(/^gousses? (de |d’)/i, "") : name, qty: q, unit } }
  const word = OTHER[rest.toLowerCase().replace(/^petites? /, "")]
  return { name: word && !slug(name).includes(slug(word)) ? of(word, name) : name, qty, unit: "" }
}

const clove = (i) => (/^gousses? d’ail$/i.test(i.name) && !i.unit ? { name: "ail", qty: i.qty, unit: i.qty === null ? "" : "gousse" } : i)

/* ---------- Titres des parties ---------- */
const title = (s) => { const t = (s ?? "").replace(/\s+/g, " ").trim().replace(/[\s:]+$/, ""); if (!t) return ""; const l = (t === t.toUpperCase() ? t.toLowerCase() : t).replace(/'/g, "’"); return l.charAt(0).toUpperCase() + l.slice(1) }
function steps(list) {
  const out = []
  let last = null, fresh = false
  for (const { section, text } of list) {
    let t = text.replace(/\s+/g, " ").trim()
    if (!t) continue
    if (!/[.!?:…)]$/.test(t)) t += "."
    t = t.replace(/'/g, "’").replace(/oeuf/g, "œuf").replace(/Oeuf/g, "Œuf")
    const s = title(section), head = s && s !== last
    // Une étape de quelques mots se lit mieux à la suite de la précédente.
    if (!head && !fresh && out.length && t.length < 45) out[out.length - 1] += " " + t
    else out.push((head ? s + " : " : "") + t.charAt(0).toUpperCase() + t.slice(1))
    last = s
    fresh = false
  }
  return out
}

/* ---------- Choix des recettes ---------- */
const CAT = { dessert: "Dessert", planche: "En-cas", fromage: "Entrée et soupe", reception: "Entrée et soupe" }
const SKIP = new Set(["cocktail", "sauce"])
/* Produits réservés aux professionnels, introuvables en magasin. */
const PRO = /-(trimoline|stabilisateur|stab\w*|xanthane?|xantane|gomme|isomalt|dextrose|atomise|glucose|pectine|masse-gelatine|carcasse|abatti|metil\w*|gellan|lecithine|ascorbique|sorbitol|maltodextrine|azote|cartouche)-/
/* Plats relus un par un pour le menu automatique : courants, cuits, faisables chez soi, bien estimés. */
const MENU = new Set("0076 0096 0108 0120 0125 0132 0138 0143 0223 0232 0238 0248 0251 0255 0266 0267 0269 0270 0272 0273 0277 0279 0282 0288 0289 0295 0332 0337 0406 0408 0409".split(" "))
/* Volaille à moins de 65 °C à cœur : écartées. */
const UNSAFE = new Set(["0128", "0166", "0369"])
const minutesOf = ({ minutes, text }) => minutes ?? (/moins|plus|sec|\ds$/i.test(text ?? "") ? null : ((m) => (m ? +m[1] * 60 + +(m[2] || 0) : null))((text ?? "").match(/^(\d+)\s*h(?:eures?)?\s*(\d*)$/)))
const catOf = (r) => {
  const t = "-" + slug(r.title) + "-"
  if (/^-(souffle-chocolat|tartelette-de-fruit)/.test(t)) return "Dessert"
  if (CAT[r.category.slug]) return /^-(risotto|pate|burger)-/.test(t) ? "Plat" : CAT[r.category.slug]
  if (/-(mousse-au-chocolat|cheesecake|flan-bonet|montblanc|beignet-de-banane|sando-chocolat|tarte-tamarin|mousse)-/.test(t)) return "Dessert"
  if (/-(soupe|veloute|gaspacho|creme-de|carpaccio|tartare|gravla|huitre)-/.test(t)) return "Entrée et soupe"
  if (/-(salade|poke|pokebowl|buddha)-/.test(t)) return "Salade et légumes"
  return "Plat"
}

const all = JSON.parse(fs.readFileSync(src, "utf8")), out = [], missing = new Map(), dropped = {}
const drop = (why) => { dropped[why] = (dropped[why] ?? 0) + 1 }
const names = new Set()
for (const r of all) {
  if (SKIP.has(r.category.slug)) { drop("cocktail ou sauce seule"); continue }
  if (UNSAFE.has(r.recipe_id.slice(-4))) { drop("cuisson trop faible"); continue }
  if (!r.servings || r.servings > 12) { drop("portions absentes ou pour une collectivité"); continue }
  const list = r.ingredients.map((i) => ({ ...clove(ingredient(i.quantity, i.ingredient, r.servings)), section: title(i.section) })).filter((i) => i.name)
  if (list.some((i) => PRO.test("-" + slug(i.name) + "-"))) { drop("produits professionnels"); continue }
  if (list.length > 30) { drop("plus de 30 ingrédients"); continue }
  if (names.has(slug(r.title))) { drop("doublon"); continue }
  names.add(slug(r.title))
  const ing = []
  for (const i of list) {
    const same = ing.find((o) => slug(o.name) === slug(i.name) && o.unit === i.unit && o.section === i.section)
    if (same) same.qty = i.qty === null ? same.qty : (same.qty ?? 0) + i.qty
    else ing.push(i)
  }
  const minutes = minutesOf(r.duration), cat = catOf(r)
  const recipe = { name: r.title.replace(/'/g, "’").trim(), cat, servings: r.servings, minutes: minutes ?? 0, ingredients: ing, steps: steps(r.steps) }
  const kcal = perPerson(recipe).kcal
  const weight = (l) => l.reduce((a, i) => a + (i.qty ? estimate(i).g : 0), 0)
  if (kcal < 100 || kcal > 1800) { drop("portions invraisemblables"); continue }
  const unknown = ing.filter((i) => !estimate(i).known), sure = 1 - weight(unknown) / (weight(ing) || 1)
  if (sure < 0.85) { drop("calories impossibles à estimer"); continue }
  for (const i of unknown) missing.set(i.name, (missing.get(i.name) ?? 0) + 1)
  const auto = MENU.has(r.recipe_id.slice(-4))
  if (auto && (!minutes || unknown.length)) throw new Error("À revoir pour le menu : " + r.title)
  out.push({ id: "metro-" + r.recipe_id.slice(-4), ...recipe, level: r.difficulty.fr ?? "", chef: r.chef ?? "", url: r.url, auto, kcal, sure })
}
if (audit) {
  console.log("INCONNUS", missing.size, [...missing].sort((a, b) => b[1] - a[1]).map(([n, c]) => n + (c > 1 ? "×" + c : "")).join(" | "))
  console.log("SANS RAYON", [...new Set(out.flatMap((r) => r.ingredients).filter((i) => guessAisle(i.name) === "Autres").map((i) => i.name))].join(" | "))
  for (const r of out) console.log(r.auto ? "*" : " ", r.id, r.cat, "|", r.name, "|", r.servings, "p", r.minutes, "min", Math.round(r.kcal), "kcal", r.sure.toFixed(2), r.level, r.ingredients.length + "i", r.steps.length + "é")
}
console.log(out.length, "recettes gardées sur", all.length, "dont", out.filter((r) => r.auto).length, "pour le menu automatique ; écartées :", dropped)
/* Format compact : lu par src/lib/ideas.ts */
const rows = out.map(({ kcal, sure, ingredients, auto, ...r }) => ({ ...r, auto: auto ? 1 : 0, ingredients: ingredients.map((i) => (i.section ? [i.name, i.qty, i.unit, i.section] : [i.name, i.qty, i.unit])) }))
fs.writeFileSync(new URL("../src/lib/metro.json", import.meta.url), "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n")
await vite.close()
