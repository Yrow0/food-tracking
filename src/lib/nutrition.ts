import { num, slug } from "./food"
import type { Ingredient, Recipe } from "./types"

/* Valeurs moyennes arrondies pour 100 g : kcal, protéines, glucides, lipides (g), puis poids d'une pièce ou d'une tranche (g).
   Produits secs et viandes : poids cru. Ce sont des estimations. */
const TABLE = `spaghetti,pate,penne,tagliatelle,nouille:355:12.5:71:1.7
riz,riz basmati:350:7.5:78:0.7
galette de riz:385:8:81:3:8
quinoa:365:14:62:6
semoule,boulgour:355:12:71:1.5
flocon d avoine,avoine:370:13.5:59:7
granola,muesli:450:10:62:17
farine:350:10:73:1
pain,pain complet,baguette:245:9:46:2:40
tortilla,wrap:305:8:50:8:60
whey:390:78:7:6
lait:46:3.3:4.8:1.6
lait de coco:185:1.8:3:18.5
yaourt,yaourt grec:75:8.5:4:3:125
skyr:60:10.5:4:0.2:140
cottage cheese:95:11.5:3:4.2
creme:290:2.4:3:30
beurre:745:0.7:0.6:82
beurre de cacahuete:620:25:14:51
fromage,emmental,gruyere,comte:365:27:1:28.5:25
parmesan:400:33:0:29.5
mozzarella:250:18:2:19:125
feta:265:15:1.5:22
oeuf:145:12.5:0.7:10.3:55
blanc d oeuf:48:10.5:0.8:0.2
blanc de poulet,poulet:110:23:0:1.8:150
cuisse de poulet:130:13:0:8.5:200
dinde:110:22:0.5:2.2:25
boeuf,boeuf hache:200:19:0:13.7
boeuf hache 5,steak:125:21:0:4.6:125
porc,filet mignon:120:21:0:4
jambon:115:20:1:3.5:40
saumon,pave de saumon:200:20:0:13.4:140
thon:112:26:0:1
cabillaud,colin:78:18:0:0.7
crevette:90:20:0.5:0.9
tofu:130:14:2:7.5
lentille:340:25:50:1.5
pois chiche:130:7.5:17:2.5
haricot rouge,haricot blanc:115:8:16:0.6
houmous:290:7:11:23
edamame:120:11:7:5
mais:95:3:17:1.5
petit pois:75:5:10:0.6
brocoli:34:2.8:3:0.4
legume,courgette:20:1.3:2.6:0.3:200
carotte:38:0.8:7:0.3:90
tomate,tomate cerise:19:0.9:3:0.2:110
tomate concassee,passata:28:1.3:4.5:0.3
oignon:40:1.2:7.5:0.1:100
echalote:70:2:14:0.1:30
ail:130:6:23:0.5:5
champignon:25:2.7:2:0.4
poireau:30:1.5:4.5:0.3:150
poivron:27:1:4.6:0.3:150
haricot vert:31:1.9:4:0.2
epinard,salade:20:2:1.4:0.4
concombre:14:0.7:2:0.1:350
pomme de terre:78:2:16:0.1:150
patate douce:86:1.6:18:0.1:200
avocat:190:2:2:19:150
citron:30:0.8:3:0.3:100
banane:90:1.1:20:0.3:120
fruit,pomme,poire,orange,kiwi:55:0.6:12:0.2:140
fruit rouge,framboise,fraise,myrtille:45:1:7.5:0.4
amande:620:21:9:52
noix,noisette:680:15:9:64
chocolat:550:8:46:35
miel,confiture:320:0.4:79:0
sucre:400:0:100:0
huile:900:0:0:100
pesto:480:5:6:48
mayonnaise:300:1:5:31
sauce soja,vinaigre:50:5:6:0
sauce teriyaki:120:4:25:0.2
moutarde:150:7:6:10
bouillon:200:10:20:8:10`.split("\n").flatMap((l) => {
  const [names, kcal, prot, carb, fat, piece] = l.split(":")
  return names.split(",").map((w) => ({ w: "-" + slug(w) + "-", kcal: +kcal, prot: +prot, carb: +carb, fat: +fat, piece: +(piece ?? 100) }))
})
/* Aromates : sans effet notable. */
const FREE = /-(sel|poivre|cumin|paprika|curry|curcuma|cannelle|herbe|persil|basilic|coriandre|thym|menthe|glacon|eau|epice)-/

const UNIT_G: Record<string, number> = { g: 1, ml: 1, "c. à s.": 14, "c. à c.": 5, "pincée": 0.5, gousse: 5, brin: 1, sachet: 10, pot: 125, "boîte": 400, botte: 100, bouteille: 750, paquet: 250, pack: 1000 }

function info(name: string) {
  const t = "-" + slug(name) + "-"
  if (FREE.test(t)) return null
  let best: (typeof TABLE)[number] | null = null, at = 1e9
  for (const e of TABLE) {
    const p = t.indexOf(e.w)
    if (p >= 0 && (p < at || (p === at && e.w.length > best!.w.length))) { best = e; at = p }
  }
  return best ?? { w: "", kcal: 100, prot: 3, carb: 12, fat: 4, piece: 100 }
}
export type Macro = { kcal: number; prot: number; carb: number; fat: number }
export const NOTHING: Macro = { kcal: 0, prot: 0, carb: 0, fat: 0 }
const mix = (f: (k: keyof Macro) => number): Macro => ({ kcal: f("kcal"), prot: f("prot"), carb: f("carb"), fat: f("fat") })
export const times = (m: Macro, n: number) => mix((k) => m[k] * n)
export const sum = (l: Macro[]): Macro => l.reduce((a, b) => mix((k) => a[k] + b[k]), NOTHING)
const grams = (i: Ingredient, piece: number) => num(i.qty) * (UNIT_G[i.unit] ?? piece)
export function macroOf(i: Ingredient): Macro {
  const e = i.qty ? info(String(i.name)) : null
  return e ? times(e, grams(i, e.piece) / 100) : NOTHING
}
/** Un aliment noté à la main. `known` est faux si son nom n'est pas dans la table. */
export function estimate(i: Ingredient): { known: boolean; g: number; macro: Macro } {
  const one = { ...i, qty: i.qty ?? 1 }, e = info(String(i.name))
  return { known: !e || !!e.w, g: grams(one, e?.piece ?? 0), macro: macroOf(one) }
}
/** Pour une personne, avec les quantités de la recette. */
export const perPerson = (r: Recipe): Macro => times(sum((r.ingredients ?? []).map(macroOf)), 1 / (num(r.servings) || 1))
/** Repères de répartition : 25 % des calories en protéines, 45 % en glucides, 30 % en lipides. */
export const split = (kcal: number): Macro => ({ kcal, prot: (kcal * 0.25) / 4, carb: (kcal * 0.45) / 4, fat: (kcal * 0.3) / 9 })
export const kcalText = (k: number) => (Math.round(k / 10) * 10).toLocaleString("fr-FR") + " kcal"

/* ---------- Besoin estimé (Mifflin-St Jeor) ---------- */
export type Body = { sex: "f" | "h"; age: number; cm: number; kg: number; act: number; goal: number }
export const ACTIVITY = [["1.2", "Peu actif, surtout assis"], ["1.375", "Un peu actif, 1 à 3 séances par semaine"], ["1.55", "Actif, 3 à 5 séances par semaine"], ["1.725", "Très actif, 6 séances ou plus"]] as const
export const GOALS = [["-0.15", "Perdre du poids doucement"], ["0", "Garder mon poids"], ["0.1", "Prendre du muscle"]] as const
export const KCAL_MIN = 1200, KCAL_MAX = 5000
export function dailyNeed(b: Body) {
  const rest = 10 * b.kg + 6.25 * b.cm - 5 * b.age + (b.sex === "h" ? 5 : -161)
  const need = rest * b.act * (1 + b.goal)
  return Math.round(Math.min(KCAL_MAX, Math.max(b.sex === "h" ? 1500 : KCAL_MIN, need)) / 50) * 50
}
