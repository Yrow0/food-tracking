import type { Ingredient } from "./types"

export const AISLES = ["Fruits et légumes", "Boucherie et poisson", "Frais et crèmerie", "Boulangerie", "Épicerie salée", "Épicerie sucrée", "Surgelés", "Boissons", "Maison et hygiène", "Autres"]
export const CATS = ["Plat", "Entrée et soupe", "Salade et légumes", "Dessert", "Petit déjeuner", "En-cas"]

export const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0)

/** Identifiant stable d'un nom : sans accent, sans pluriel. Sert de clé en base, ne pas changer. */
export function slug(s: string) {
  const r = s.toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/[sx]$/, "") : w)).join("-")
  return (r || "x" + [...s].map((c) => c.codePointAt(0)!.toString(36)).join("")).slice(0, 120)
}

/* Une ligne par rayon, dans l'ordre d'AISLES */
const WORDS = `fruit,fruit rouge,legume,patate douce,myrtille,pomme,poire,banane,orange,citron,clementine,mandarine,kiwi,fraise,framboise,raisin,melon,pasteque,peche,abricot,mangue,ananas,avocat,tomate,salade,laitue,roquette,epinard,carotte,courgette,aubergine,poivron,concombre,oignon,echalote,ail,poireau,chou,brocoli,champignon,pomme de terre,patate,navet,radi,betterave,celeri,fenouil,haricot vert,petit pois,courge,potimarron,butternut,potiron,gingembre,persil,basilic,coriandre,menthe,ciboulette,thym frais,aneth,endive,mache,jus de citron,herbe,asperge,artichaut,panai,groseille,cerise,griotte,figue,grenade,pamplemousse,pomelo,kumquat,yuzu,passion,rhubarbe,cassi,mure,pitaya,papaye,coing,prune,nectarine,cebette,ciboule,estragon,cerfeuil,romarin,oseille,cresson,cressonnette,roquette,pourpier,cress,jeune pousse,pousse,petite pousse,batavia,romaine,sucrine,iceberg,mesclun,feuille de chene,cepe,girolle,morille,pleurote,shiitake,shitake,chanterelle,truffe,trompette de la mort,salsifi,topinambour,rutabaga,romanesco,blette,cote de blette,pois gourmand,sugar pea,feve,fevette,germe de soja,germe,soja,citronnelle,bouquet garni,grenaille,vitelotte,bintje,ratte,liveche,melisse,sauge,fleur,salicorne,zeste,marron,chataigne,piment frai,jalapeno,shiso
poulet,boeuf,porc,veau,agneau,dinde,canard,steak,viande,saucisse,chipolata,merguez,lardon,jambon,bacon,chorizo,saucisson,saumon,cabillaud,poisson,crevette,truite,moule,colin,roti,escalope,volaille,pintade,supreme de volaille,aileron,canette,magret,foie gra,foie de volaille,caille,pigeon,lapin,chevreuil,cerf,sanglier,filet mignon,bavette,rumsteack,faux filet,entrecote,tomahawk,paleron,macreuse,bresaola,echine,cochon,travers,lard,poitrine,poitrine fumee,pancetta,coppa,spianata,mortadelle,porchetta,speck,prosciutto,boudin,andouillette,diot,rillette,rillon,bar,daurade,dorade,lieu,merlu,sole,turbot,mulet,lotte,rascasse,rouget,st pierre,saint pierre,seriole,fletan,maquereau,anchoi,saint jacque,st jacque,noix de saint jacque,noix de st jacque,coque,palourde,huitre,couteau,gambas,langoustine,homard,crabe,tourteau,calamar,poulpe,seiche,sepion,escargot,caviar,tarama,crepine,noix de veau,filet de poisson
cottage cheese,lait,beurre,creme,yaourt,fromage,emmental,gruyere,comte,parmesan,mozzarella,feta,chevre,camembert,ricotta,mascarpone,oeuf,skyr,petit suisse,pate feuilletee,pate brisee,pate a pizza,pate sablee,tofu,burrata,raclette,burratina,brousse,faisselle,fromage blanc,fromage frai,philadelphia,cream cheese,st moret,saint moret,boursin,brie,reblochon,tomme,morbier,maroille,munster,ossau iraty,roquefort,gorgonzola,bleu,cheddar,pecorino,parmigiano,crescenza,scamorza,scarmoza,taleggio,etivaz,beaufort,cantal,vacherin,rocamadour,feuilletage,noix de beurre,raviole,ravioli,gnocchi,houmou,levure fraiche,feuille de brick,jaune,seitan
pain,baguette,brioche,croissant,tortilla,wrap,pita,burger,bun,bagel,shokupan,piadina,naan,fougasse,crouton,gressin
pate,spaghetti,penne,tagliatelle,coquillette,macaroni,lasagne,nouille,passata,riz,semoule,quinoa,boulgour,lentille,poi chiche,haricot rouge,haricot blanc,tomate concassee,tomate pelee,concentre de tomate,sauce tomate,coulis de tomate,sauce,pesto,huile,vinaigre,moutarde,mayonnaise,ketchup,sel,poivre,epice,curry,cumin,paprika,curcuma,piment,herbe de provence,thym,laurier,origan,bouillon,lait de coco,creme de coco,thon,sardine,olive,cornichon,capre,mais,chip,cracker,farine,maizena,noix de muscade,flocon,linguine,linguini,fettuccine,pappardelle,radiatori,fregola,farro,epeautre,petit epeautre,ble,sarrasin,kasha,soba,vermicelle,crozet,feuille de riz,feuille de rouleau de printemp,chapelure,panko,panure,fecule,fond,fond de veau,fumet,bisque,miso,mirin,nuoc mam,dashi,ponzu,wasabi,raifort,capron,tapenade,anchoiade,piquillo,sesame,graine,graine de sesame,safran,cannelle,canelle,cardamome,badiane,girofle,clou de girofle,genievre,baie,muscade,sauge sechee,ra el hanout,raz el hanout,tandoori,vadouvan,tabasco,sriracha,harissa,chili,nori,feuille d algue,algue,wakame,kombu,katsuobushi,furikake,tahini,encre de seiche,choucroute,haricot noir,haricot coco,polenta,tamarin,puree de tamarin,graisse d oie,assaisonnement,jus de veau,jus de viande,consomme
whey,granola,muesli,galette de riz,sucre,chocolat,cacao,miel,confiture,levure,vanille,cereale,flocon d avoine,avoine,biscuit,gateau,compote,amande,noisette,noix,beurre de cacahuete,cacahuete,pate a tartiner,sirop,pepite,cassonade,vergeoise,praline,nougat,feuilletine,speculoo,cantucci,amaretti,meringue,marshmallow,nutella,pistache,pignon,noix de pecan,pecan,cajou,noix de cajou,noix de coco,coco rape,arachide,sucre glace,couverture,gelatine,feuille de gelatine,agar,poudre a lever,bicarbonate,cranberry,raisin sec,datte,pruneau,feve tonka,arome
edamame,glacon,surgele,glace,frite,sorbet
eau,jus,soda,coca,biere,vin,cafe,the,tisane,limonade,champagne,cidre,vermouth,noilly prat,martini,madere,porto,sake,marsala,cognac,rhum,whisky,armagnac,calvado,gin,pastis,ricard,vodka,liqueur
papier toilette,essuie tout,lessive,liquide vaisselle,eponge,savon,shampoing,dentifrice,gel douche,deodorant,sac poubelle,mouchoir,coton,nettoyant,javel,adoucissant,tablette,pile,ampoule,film alimentaire,aluminium,papier cuisson,rasoir,cure dent,pique`
  .split("\n").flatMap((l, aisle) => l.split(",").map((w) => ({ w: "-" + slug(w) + "-", aisle })))

export function guessAisle(name: string, own?: Record<string, string>) {
  const s = slug(name), t = "-" + s + "-"
  if (own && AISLES.includes(own[s])) return own[s]
  if (t.includes("-surgele")) return AISLES[6]
  let best: { p: number; l: number; aisle: number } | null = null
  for (const { w, aisle } of WORDS) {
    const p = t.indexOf(w)
    if (p >= 0 && (!best || p < best.p || (p === best.p && w.length > best.l))) best = { p, l: w.length, aisle }
  }
  return AISLES[best ? best.aisle : 9]
}

const UNITS: [string, string][] = [["g","g|gr|grammes?"],["kg","kg|kilos?"],["ml","ml"],["cl","cl"],["l","l|litres?"],["c. à s.","c\\.? ?à ?\\.?s\\.?|cs|càs|cuill[eè]res? à soupe"],["c. à c.","c\\.? ?à ?\\.?c\\.?|cc|càc|cuill[eè]res? à caf[eé]"],["pincée","pinc[eé]es?"],["gousse","gousses?"],["tranche","tranches?"],["boîte","bo[iî]tes?"],["sachet","sachets?"],["paquet","paquets?"],["pot","pots?"],["botte","bottes?"],["brin","brins?"],["bouteille","bouteilles?"],["pack","packs?"]]
const UNIT_RE = UNITS.map(([u, r]) => [u, new RegExp("^(?:" + r + ")(?=\\s|$)\\s*", "i")] as const)
export const UNIT_NAMES = UNITS.map((u) => u[0])

const N = "(\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?|[½¼¾])"
export function toNumber(s: string) {
  const f = { "½": 0.5, "¼": 0.25, "¾": 0.75 }[s]
  if (f) return f
  if (s.includes("/")) { const [a, b] = s.split("/").map(Number); return b ? a / b : a }
  return Number(s.replace(",", "."))
}
export const toBase = (q: number, u: string): [number, string] =>
  u === "kg" ? [q * 1000, "g"] : u === "l" ? [q * 1000, "ml"] : u === "cl" ? [q * 10, "ml"] : [q, u]

/** « 200 g farine », « 2 c. à s. d'huile », « pommes 1 kg » ou simplement « sel ». */
export function parseLine(line: string): Ingredient | null {
  let s = line.trim().replace(/^[-•*]\s*/, "").replace(/\s+/g, " ")
  let qty: number | null = null, unit = ""
  let m = s.match(new RegExp("^" + N + "\\s*(?:x\\s+)?(.*)$", "i"))
  if (m) { qty = toNumber(m[1]); s = m[2] }
  else if ((m = s.match(new RegExp("^(.+?)\\s+(?:x\\s*)?" + N + "\\s*(\\S*)$", "i")))) {
    const tail = m[3], k = UNIT_RE.find(([, r]) => r.test(tail))
    if (k || !tail) { qty = toNumber(m[2]); unit = k ? k[0] : ""; s = m[1] }
  }
  if (qty !== null && !unit)
    for (const [k, r] of UNIT_RE)
      if (r.test(s)) { const rest = s.replace(r, ""); if (rest) { unit = k; s = rest } break }
  if (unit) s = s.replace(/^(de |d['’]\s*|du |des )/i, "")
  s = s.trim()
  if (!s) return null
  if (qty !== null) [qty, unit] = toBase(qty, unit)
  return { name: s.slice(0, 120), qty, unit }
}

const FRACTIONS: [number, string][] = [[0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1 / 3, "⅓"], [2 / 3, "⅔"]]
function nice(n: number) {
  const whole = Math.floor(n + 0.01)
  for (const [v, c] of FRACTIONS) if (Math.abs(n - whole - v) < 0.04) return (whole || "") + c
  return String(Math.round(n * 10) / 10).replace(".", ",")
}
/** `shop` arrondit à l'unité supérieure ce qui s'achète à la pièce. */
export function formatQty(qty: number | null | undefined, unit: string, shop = false) {
  if (qty === null || qty === undefined) return ""
  let q = num(qty)
  if (unit === "g" || unit === "ml") {
    q = q >= 50 ? Math.round(q / 5) * 5 : Math.round(q)
    return q >= 1000 ? String(Math.round(q / 10) / 100).replace(".", ",") + (unit === "g" ? " kg" : " l") : q + " " + unit
  }
  if (shop && !/^c\. |pinc/.test(unit)) q = Math.ceil(q - 0.01)
  return nice(q) + (unit ? " " + unit + (q >= 2 && !unit.startsWith("c.") ? "s" : "") : "")
}
export const lineOf = (i: Ingredient) => [formatQty(i.qty, i.unit), i.name].filter(Boolean).join(" ")
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
