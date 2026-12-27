import { num, slug } from "./food"
import type { Ingredient, Recipe } from "./types"

/* Valeurs moyennes arrondies pour 100 g : kcal, protéines (g), puis poids d'une pièce ou d'une tranche (g).
   Produits secs et viandes : poids cru. Ce sont des estimations. */
const TABLE = `spaghetti,pate,penne,tagliatelle,nouille:355:12.5
riz,riz basmati:350:7.5
galette de riz:385:8:8
quinoa:365:14
semoule,boulgour:355:12
flocon d avoine,avoine:370:13.5
granola,muesli:450:10
farine:350:10
pain,pain complet,baguette:245:9:40
tortilla,wrap:305:8:60
whey:390:78
lait:46:3.3
lait de coco:185:1.8
yaourt,yaourt grec:75:8.5:125
skyr:60:10.5:140
cottage cheese:95:11.5
creme:290:2.4
beurre:745:0.7
beurre de cacahuete:620:25
fromage,emmental,gruyere,comte:365:27:25
parmesan:400:33
mozzarella:250:18:125
feta:265:15
oeuf:145:12.5:55
blanc d oeuf:48:10.5
blanc de poulet,poulet:110:23:150
cuisse de poulet:130:13:200
dinde:110:22:25
boeuf,boeuf hache:200:19
boeuf hache 5,steak:125:21:125
porc,filet mignon:120:21
jambon:115:20:40
saumon,pave de saumon:200:20:140
thon:112:26
cabillaud,colin:78:18
crevette:90:20
tofu:130:14
lentille:340:25
pois chiche:130:7.5
haricot rouge,haricot blanc:115:8
houmous:290:7
edamame:120:11
mais:95:3
petit pois:75:5
brocoli:34:2.8
legume,courgette:20:1.3:200
carotte:38:0.8:90
tomate,tomate cerise:19:0.9:110
tomate concassee,passata:28:1.3
oignon:40:1.2:100
echalote:70:2:30
ail:130:6:5
champignon:25:2.7
poireau:30:1.5:150
poivron:27:1:150
haricot vert:31:1.9
epinard,salade:20:2
concombre:14:0.7:350
pomme de terre:78:2:150
patate douce:86:1.6:200
avocat:190:2:150
citron:30:0.8:100
banane:90:1.1:120
fruit,pomme,poire,orange,kiwi:55:0.6:140
fruit rouge,framboise,fraise,myrtille:45:1
amande:620:21
noix,noisette:680:15
chocolat:550:8
miel,confiture:320:0.4
sucre:400:0
huile:900:0
pesto:480:5
mayonnaise:300:1
sauce soja,vinaigre:50:5
sauce teriyaki:120:4
moutarde:150:7
bouillon:200:10:10`.split("\n").flatMap((l) => {
  const [names, kcal, prot, piece] = l.split(":")
  return names.split(",").map((w) => ({ w: "-" + slug(w) + "-", kcal: +kcal, prot: +prot, piece: +(piece ?? 100) }))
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
  return best ?? { w: "", kcal: 100, prot: 3, piece: 100 }
}
export type Macro = { kcal: number; prot: number }
export function macroOf(i: Ingredient): Macro {
  const e = i.qty ? info(String(i.name)) : null
  if (!e) return { kcal: 0, prot: 0 }
  const g = num(i.qty) * (UNIT_G[i.unit] ?? e.piece)
  return { kcal: (g * e.kcal) / 100, prot: (g * e.prot) / 100 }
}
export const sum = (l: Macro[]): Macro => l.reduce((a, b) => ({ kcal: a.kcal + b.kcal, prot: a.prot + b.prot }), { kcal: 0, prot: 0 })
/** Pour une personne, avec les quantités de la recette. */
export function perPerson(r: Recipe): Macro {
  const t = sum((r.ingredients ?? []).map(macroOf)), n = num(r.servings) || 1
  return { kcal: t.kcal / n, prot: t.prot / n }
}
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
