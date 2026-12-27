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
mozzarella,mozzarisella:250:18:2:19:125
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
bouillon:200:10:20:8:10
linguine,linguini,fettuccine,macaroni,pappardelle,lasagne,feuille de lasagne,vermicelle,soba,udon,ramen,radiatori,fusilli,rigatoni:355:12.5:71:1.7:20
fregola,farro,epeautre,petit epeautre,sarrasin,kasha,ble,orge,millet:345:12:68:2.2
gnocchi:160:4:33:1
ravioli,raviole,tortellini,panzerotti:220:9:32:6:12
fecule,maizena:350:0.3:86:0.1
chapelure,panko,panure,corn flake,gressin,crozet,biscotte:365:12:73:4
brioche,bun,shokupan,bagel,pain burger,pain a burger:290:9:50:6:70
pita,piadina,naan,pain pita,fougasse:285:9:52:4:70
croissant,feuille de brick,brick:330:9:60:5:18
feuille de riz,feuille de rouleau,galette de riz pour rouleau:340:5:80:1:10
pate feuilletee,feuilletage,pate a feuilletee:390:6:36:25:230
pate brisee,pate sablee:420:6:48:23:230
pate a pizza,paton:265:8:50:3.5:250
pate d amande:460:9:60:20
pate de curry,pate de miso,miso:180:9:22:5
crouton:420:11:65:13
biscuit,speculoo,feuilletine,cantucci,amaretti,meringue,genoise,cookie:470:6:70:18:10
creme de coco:200:2:4:20
creme fraiche:300:2.4:3:30
creme patissiere:140:4:20:5
lait concentre:325:8:55:9
mascarpone:395:5:4:40
ricotta,brousse,faisselle:145:9:4:10
burrata,burratina:260:14:2:22:125
halloumi:320:22:2:25
chevre,buche de chevre,fromage de chevre:290:19:1:23:30
fromage blanc,petit suisse:80:7.5:4:3.5:100
fromage frais,vache frai,cream cheese,philadelphia,saint moret,st moret,boursin:250:7:4:23
camembert,brie,comte,etivaz,abondance,taleggio,chevrotin,rocamadour,st nectaire,saint nectaire,st felicien,saint felicien,reblochon,raclette,longe de raclette,tomme,morbier,munster,maroille,crescenza,scamorza,scarmoza,cantal,ossau iraty,vacherin,beaufort:340:22:0.5:28:25
bleu,roquefort,gorgonzola:355:20:1:30
cheddar,mimolette:400:25:1:33:20
parmigiano,pecorino,grana padano:400:33:0:29.5
jaune d oeuf,jaune:320:16:1:28:18
oeuf de caille:155:13:1:11:10
oeuf de truite,oeuf de saumon,caviar,oeuf de poisson:210:26:2:11
dinde fumee:110:20:1:2.5:25
volaille,supreme de volaille,filet de volaille,pintade,pintadeau,coquelet,chapon,poularde:130:22:0:4.5:150
aileron:200:18:0:14:30
canard,canette,filet de canette,magret,magret de canard:200:19:0:13.5:300
confit de canard,cuisse de canard,cuisse confite:290:20:0:23:200
foie gras,escalope de foie gra,lobe de foie gra:460:8:3:46:50
foie de volaille:125:19:1:4.8:30
caille,pigeon,faisan:180:21:0:11:150
lapin:140:21:0:6:200
veau,escalope de veau,noix de veau,filet de veau,quasi de veau,ris de veau,longe de veau:135:21:0:5.5:130
agneau,gigot d agneau,epaule d agneau,selle d agneau,carre d agneau:215:18.5:0:15.5:150
chevreuil,cerf,sanglier:120:22:0:3:150
macreuse,bavette,rumsteack,faux filet,entrecote,tournedo,paleron,tomahawk,onglet,bresaola,filet de boeuf:165:21.5:0:8.5:150
viande hachee,viande:190:19:0:12.5:125
echine,travers de porc,travers,cochon,poitrine de cochon,poitrine de porc,ventreche:260:17:0:21:180
graisse d oie,graisse de canard,saindoux:890:0:0:99
lard,lardon,poitrine fumee,poitrine,bacon,pancetta,guanciale:300:16:0.5:26:15
chorizo,saucisson,coppa,spianata,mortadelle,porchetta,salami,n duja,boudin,andouille,andouillette,rillette,rillon,figatelli:380:22:2:32:12
saucisse,merguez,chipolata,diot,chair a saucisse:290:16:1.5:24:100
jambon cru,jambon de parme,jambon sec,speck,prosciutto,serrano:230:27:0.5:13:15
truite,truite fumee:150:20:0:7.5:120
maquereau,sardine,filet de sardine:190:19:0:12.5:60
anchoi:180:25:0:9:5
bar,filet de bar,daurade,dorade,lieu,merlu,sole,turbot,mulet,lotte,poisson,saint pierre,rouget,rascasse,vive,st pierre,filet de poisson,haddock:95:19:0:2:150
seriole,filet de seriole:145:23:0:5.5:150
fletan:105:20:0:2.5:150
saint jacque,st jacque,noix de saint jacque,noix de st jacque,petoncle:85:17:2.5:0.8:25
moule,coque,palourde,huitre,couteau,coquillage,bulot:85:12:4:2:10
gambas,langoustine,homard,crabe,tourteau,ecrevisse,queue de langoustine:92:20:0.5:1:35
calamar,poulpe,encornet,sepion,seiche:85:16.5:1.5:1:150
escargot:90:16:2:1.4:6
seitan:140:25:6:2
haricot noir,haricot coco,cocos,coco de paimpol,feve,fevette:110:8:14:0.6
soja,pousse de soja,germe de soja,pousse de haricot mungo,germe:35:3.5:3.5:0.5
chou de bruxelle:45:3.5:5:0.4
aubergine,mini aubergine:28:1:4:0.2:280
potimarron,butternut,courge,potiron,courge butternut:38:1.2:7.5:0.2:900
fenouil,bulbe de fenouil:27:1.2:4:0.2:220
asperge,pointe d asperge:22:2.4:2:0.2:25
artichaut,coeur d artichaut:42:2.6:4:0.2:120
betterave,mini betterave:43:1.7:8:0.1:120
celeri rave:35:1.3:5:0.3:700
celeri,branche de celeri,celeri branche:17:1:1.8:0.2:50
chou,choux,chou vert,chou rouge,chou chinoi,pak choi,kale:28:2:4:0.3:800
chou fleur,romanesco,chou romanesco:27:2.2:3:0.3:700
navet,rutabaga,mini navet,panai,topinambour,salsifi,cerfeuil tubereux:55:1.4:11:0.3:100
radi,daikon:16:0.8:2:0.1:12
blette,cote de blette,oseille,cresson,cressonnette,pourpier:19:2:1.8:0.3:50
laitue,sucrine,romaine,iceberg,batavia,feuille de chene,mache,mesclun,endive,trevise:16:1.3:1.6:0.2:200
roquette,jeune pousse,petite pousse,salicorne:23:2.3:2:0.5:20
feuille de laitue,feuille de salade,feuille de romaine:16:1.3:1.6:0.2:15
cebette,ciboule,oignon nouveau,oignon grelot,cive:32:1.7:4.5:0.2:15
cepe,girolle,morille,pleurote,shiitake,shitake,chanterelle,trompette,eryngii,enoki:32:2.8:3.5:0.5:20
truffe:90:6:10:0.5:20
pois gourmand,sugar pea,flageolet:40:2.8:6:0.2:4
grenaille,ratte,vitelotte,bintje,frite,roseval,charlotte:82:2:17:0.1:60
puree de pomme de terre:100:2:15:3.5
ratatouille:55:1:5:3.3
piquillo,poivron grille:35:1.2:5:0.5:35
piment,jalapeno,habanero:38:1.8:6:0.4:10
citron vert,yuzu,kumquat,combava:32:0.7:5:0.2:70
jus de citron,jus de yuzu:25:0.4:6:0.1:40
jus d orange,jus de pomme,jus de pamplemousse,jus de fruit,jus d ananas:45:0.5:10:0.1
clementine,mandarine:47:0.8:9:0.2:70
pamplemousse,pomelo:38:0.7:7:0.1:300
mangue:65:0.7:14:0.3:300
ananas:52:0.4:11.5:0.2:900
papaye,melon,pasteque:35:0.6:7.5:0.2:900
peche,abricot,nectarine,prune,coing,figue:52:0.8:11:0.2:80
rhubarbe:16:0.8:1.5:0.2:100
raisin,cerise,griotte,grenade,litchi:68:0.8:15:0.4:150
groseille,cassi,mure:45:1.2:7:0.5
passion,fruit de la passion,maracuja:75:2.2:12:0.6:35
pitaya:50:1.1:11:0.4:300
raisin sec,cranberry sechee,raisin de corinthe,cranberry,datte,pruneau,abricot sec,figue seche,mangue sechee:300:2.5:70:0.5:8
marron,chataigne:180:2.5:36:2
coco rape,noix de coco,poudre coco:640:6:7:62
noix de cajou,cajou,pecan,noix de pecan,pistache,pignon,pignon de pin,macadamia:620:18:15:52
noix de beurre:745:0.7:0.6:82:10
cacahuete,arachide:600:26:12:49
sesame,graine de sesame,graine de courge,graine de tournesol,graine de lin,graine de chia,graine de pavot,graine,tahini,tahin:580:20:10:50
praline,pate a tartiner,nutella:545:6:55:33
cacao:380:22:15:20
couverture:560:7:48:37
sirop,sirop d erable,sirop d agave,melasse:300:0:75:0
cassonade,vergeoise:390:0:97:0
bonbon,marshmallow,nougat:370:3:80:4
sorbet:120:0.5:29:0.2:50
glace,creme glacee:200:3.5:23:10:50
harissa,ketchup,sauce barbecue,sauce hoisin,sauce tonkatsu,sauce chili,sriracha,sauce sriracha,sauce piquante,sauce aigre douce:130:1.5:28:0.5
sauce tomate,sauce pizza:50:1.4:7:1.6
concentre de tomate:85:4.5:14:0.5
tomate sechee,tomate confite:200:6:18:10:8
olive,olive noire,tapenade,anchoiade:190:1.3:2:19:4
cornichon,capre,capron,pickle,choucroute:20:1:2:0.2:8
gomasio:500:17:12:42
nuoc mam,sauce poisson,sauce nuoc nam,ponzu:50:7:5:0
mirin:230:0.3:44:0
vin,vin blanc,vin rouge,champagne,cidre,biere,vin jaune:70:0.1:2:0
porto,vermouth,noilly prat,martini,madere,sake,marsala:140:0.2:10:0
cognac,rhum,whisky,armagnac,calvado,gin,pastis,ricard,vodka,liqueur:240:0:3:0
houmou:290:7:11:23
guacamole:160:2:3:15
tarama:480:7:9:47
wasabi,raifort:110:4:16:4
puree de tamarin,tamarin:240:2.8:57:0.6
bouillon de volaille,bouillon de legume,bouillon de boeuf,bouillon de poule:8:0.8:0.6:0.2
fond,fond de veau,fond blanc,fond de volaille,fumet,fumet de poisson,jus de veau,jus de viande,jus d agneau,dashi,consomme,jus de moule:15:1.5:1.5:0.4
bisque,soupe de poisson:60:3:4:3.5
encre de seiche,crepine:100:10:3:5:20`.split("\n").flatMap((l) => {
  const [names, kcal, prot, carb, fat, piece] = l.split(":")
  return names.split(",").map((w) => ({ w: "-" + slug(w) + "-", kcal: +kcal, prot: +prot, carb: +carb, fat: +fat, piece: +(piece ?? 100) }))
})
/* Aromates, herbes, gélifiants : sans effet notable. */
const FREE = `sel,poivre,cumin,paprika,curry,curcuma,cannelle,canelle,herbe,persil,basilic,coriandre,thym,menthe,glacon,eau,epice,ciboulette,aneth,cerfeuil,laurier,feuille de laurier,romarin,estragon,origan,sauge,marjolaine,liveche,melisse,verveine,citronnelle,shiso,bouquet garni,safran,muscade,noix de muscade,vanille,badiane,anis,cardamome,girofle,clou de girofle,genievre,baie,baie de genievre,quatre epice,ras el hanout,raz el hanout,garam masala,piment d espelette,piment espelette,piment de cayenne,piment en poudre,piment doux,piment en flocon,chili en poudre,tabasco,gingembre,galanga,tandoori,vadouvan,gelatine,feuille de gelatine,agar,levure,poudre a lever,bicarbonate,colorant,cress,criste marine,ficoide,mouron,tagete,sarriette,poudre d hibiscu,poudre d agrume,spigol,affilla,fleur,pousse de betterave,pousse de shiso,zeste,zeste de citron,zeste de citron vert,zeste d orange,zeste de pamplemousse,nori,feuille d algue,algue,wakame,kombu,katsuobushi,bonite sechee,furikake,the,cafe,charbon,combawa,kafir,arome,foin,feuille de citronnier,feuille de combawa,feuille de bananier,aromate,oxali,ail des our,sumac,zaatar,graine de fenouil,graine de coriandre,graine de cumin,graine de moutarde,fenugrec,sechuan,sichuan,assaisonnement,papier,pique,cure dent`
  .split(",").map((w) => ({ w: "-" + slug(w) + "-", kcal: 0, prot: 0, carb: 0, fat: 0, piece: 0 }))
const ALL = [...TABLE, ...FREE]
/* « 2 rondelles de citron » : quelques grammes, pas un citron entier. */
const BIT = /^-(feuille|zeste|branche|tige|rondelle|quartier|copeau|lamelle|petale|brin|baton|de|pistil)-/

const UNIT_G: Record<string, number> = { g: 1, ml: 1, "c. à s.": 14, "c. à c.": 5, "pincée": 0.5, gousse: 5, brin: 1, sachet: 10, pot: 125, "boîte": 400, botte: 100, bouteille: 750, paquet: 250, pack: 1000 }

function info(name: string) {
  const t = "-" + slug(name) + "-"
  let best: (typeof TABLE)[number] | null = null, at = 1e9
  for (const e of ALL) {
    const p = t.indexOf(e.w)
    if (p >= 0 && (p < at || (p === at && e.w.length > best!.w.length))) { best = e; at = p }
  }
  if (best && !best.kcal) return null
  if (best && best.piece > 10 && BIT.test(t)) return { ...best, piece: /^-feuille-de-(?:brick|lasagne|riz|rouleau)/.test(t) ? best.piece : 10 }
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
