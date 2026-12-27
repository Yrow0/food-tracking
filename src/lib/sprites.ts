import { aisleOf } from "./store"
import { AISLES, slug } from "./food"

/* Dessins de 12 x 12 pixels, une lettre par couleur. */
const COLORS: Record<string, string> = {
  o: "#ff8c42", O: "#d9601a", g: "#5fc255", G: "#2a8a45", y: "#ffe066", Y: "#e0a81f", w: "#ffffff", W: "#cfd3ea",
  r: "#f4574d", R: "#c02f3a", b: "#7cc6ff", B: "#3b7fd1", n: "#b9773f", N: "#7f4a22", p: "#f9d3a5", P: "#dba066",
  v: "#b77fd9", V: "#7d4aa8", k: "#1a1033", l: "#d3ef9f",
}
const ART = {
  carrot: "......g.g...|....g.gg....|.....ggg.g..|....ooggg...|...ooooo....|...oOooO....|..ooooO.....|..oOoO......|.oooO.......|.ooO........|oO..........|............",
  broccoli: "....ggg.....|..gggGggg...|.ggGgggGgg..|.gggggGggG..|gGgggGgggGg.|ggggGgggggG.|.gGglllGgG..|...llllG....|....llG.....|....llG.....|....llG.....|............",
  lemon: "............|....yyyy....|..yywyyyyy..|.yywyyyyyyy.|.ywyyyyyyyyY|yyyyyyyyyyYY|yyyyyyyyyyYY|.yyyyyyyyYY.|.Yyyyyyyyy..|..YYyyyYY...|....YYYY....|............",
  fish: "............|............|...oooo...o.|..oooooo.oo.|.okoowoooO..|ooooowoooO..|ooooowoooO..|.OooowooooO.|..OOOOOO.OO.|...OOOO...O.|............|............",
  egg: "............|....www.....|...wwwpp....|..wwwppppp..|..wwpppppp..|.wwppppppPP.|.wpppppppPP.|.ppppppppPP.|.PpppppppPP.|..PpppppPP..|...PPPPPP...|............",
  cheese: "............|........yy..|......yyyyy.|....yyyyyyyy|..yyyyyyyyyy|YYYYYYYYYYYY|yyyyyyyyyyyy|yyYYyyyyyYyy|yyYYyyyyyyyy|yyyyyyYYyyyy|yyyyyyYYyyyy|............",
  pasta: ".y.y.y.y.y..|.y.y.y.y.y..|.y.y.y.y.y..|..yyyyyyy...|..rrrrrrr...|..RRRRRRR...|..yyyyyyy...|.y.y.y.y.y..|.y.y.y.y.y..|.Y.Y.Y.Y.Y..|.Y.Y.Y.Y.Y..|............",
  rice: "............|...bbbbbb...|....BBBB....|..wwwwwwww..|.wwwwwwwwwW.|.wwBwwwBwwW.|.wwwwBwwwwW.|.wwBwwwBwwW.|.wwwwBwwwwW.|.wwwwwwwwWW.|..WWWWWWWW..|............",
  coconut: "............|...nnnnnn...|..nwwwwwwn..|.nwwwwwwwwn.|nwwwWWWWwwwn|nwwWWWWWWwwn|nwwWWWWWWwwN|nwwwWWWWwwwN|.nwwwwwwwwN.|..NwwwwwwN..|...NNNNNN...|............",
  pot: "...W..W..W..|..W..W..W...|...W..W..W..|............|.BBBBBBBBBB.|BbbbbbbbbbBB|B.bwbbbbbB.B|.BbwbbbbbbB.|..bwbbbbbB..|..bbbbbbbB..|..BBBBBBBB..|............",
  tomato: "............|....G.G.....|...GGgGG....|..rrGGrrrr..|.rrrrGrrrrr.|.rwrrrrrrrR.|rwwrrrrrrrRR|rwrrrrrrrrRR|.rrrrrrrrRR.|.rrrrrrrRRR.|..RRRRRRRR..|............",
  onion: ".....g......|....g.g.....|.....P......|....PPP.....|...pPpPp....|..pPpppPpp..|.pPppPppPpP.|.pPppPppPpP.|.pPppPppPPP.|..PppPpPPP..|...PPPPPP...|....P.P.P...",
  garlic: "............|.....P......|.....w......|....www.....|...wwWww....|..wwWwwWww..|.wwWwwwwWwW.|.wwWwvwwWwW.|.wwWwvwwWwW.|..wwWwwWwW..|...WWWWWW...|............",
  potato: "............|............|....ppppp...|..ppppppppp.|.pppPppppppP|.ppppppPpppP|ppppppppppPP|ppPpppppppPP|pppppPppppP.|.pppppppPPP.|..PPPPPPP...|............",
  apple: "......N.....|.....N.gg...|.....Ngg....|..rrr.rrrr..|.rrrrrrrrrr.|.rwrrrrrrrR.|.rwrrrrrrrR.|.rrrrrrrrrR.|.rrrrrrrrRR.|..rrrrrrRR..|...RR.RRR...|............",
  banana: "........NN..|........yy..|........yyy.|........yyy.|.......yyyY.|......yyyyY.|N....yyyyyY.|yyyyyyyyyY..|.yyyyyyyYY..|..YYYYYYY...|............|............",
  leaf: "............|...gg.ggg...|..gggggggg..|.ggglggglgg.|.glggglgggG.|ggglggllgggG|gggglllggglG|.gggglggllG.|.Ggggllggg..|..GGglllGG..|....llll....|............",
  cucumber: "............|.........gg.|........gGgg|.......gggGg|......gGggG.|.....gggGg..|....gGggG...|...gggGg....|..gGggG.....|.gggGg......|.GgGG.......|............",
  leek: "..G...G..G..|..GG.gG.GG..|...GGgGGG...|...GggggG...|....gggg....|....llll....|....llll....|....wwwW....|....wwwW....|....wwwW....|....wwww....|...P.P.PP...",
  mushroom: "............|....nnnn....|..nnwwnnnn..|.nnnwwnnnwn.|.nnnnnnnnnn.|nwwnnnwwnnnN|NNNNNNNNNNNN|....pppP....|....pppP....|....pppP....|....pppPP...|............",
  herb: "......g.....|...g.gg.g...|..gg.g.gg...|...ggggg.g..|.g..gg..gg..|.gg.g.ggg...|..ggggg.....|....gg......|....Gg......|....G.......|...GG.......|............",
  chicken: "............|.....nnnn...|...nnpnnnn..|..nnpnnnnnn.|..npnnnnnnN.|..nnnnnnnnN.|..nnnnnnnN..|...nnnnNN...|..wwNNNN....|.www........|wwww........|.ww.........",
  steak: "............|...RRRRRR...|..RrrrrrrRR.|.RrrwwrrrrrR|.RrwrrwrrrrR|RrrwrrwrrrrR|RrrrwwrrwrrR|RrrrrrrwwrrR|.RrrrrrrrrRR|..RRrrrrRRR.|....RRRR....|............",
  milk: "............|...wwwwww...|...WWWWWW...|..wwwwwwWW..|.bbbbbbbbBB.|.wwwwwwwwWW.|.wwbbbbwwWW.|.wwbbbbwwWW.|.wwwwwwwwWW.|.bbbbbbbbBB.|.bbbbbbbbBB.|............",
  butter: "............|............|............|...yyyyyyyyy|..yyyyyyyyyY|.yyyyyyyyyYY|yyyyyyyyyYYY|YYYYYYYYYYYY|yyyyyyyyyYY.|yyyyyyyyyY..|WWWWWWWWWWW.|............",
  yogurt: "............|.........W..|........W...|.WWWWWWWWWW.|.wwwwwwwwww.|..bbbbbbbB..|..bwwwwwbB..|..bwwwwwbB..|..bbbbbbbB..|...bbbbbB...|...BBBBBB...|............",
  bread: "............|............|.........nn.|.......nnpnn|.....nnpnnnN|....npnnnpnN|...nnnnpnnN.|..npnnnnnN..|.nnnpnnNN...|.nnnnNN.....|..NNN.......|............",
  bag: "............|...pppppp...|....PPPP....|..pppppppp..|.ppppppppPP.|.ppnnnnppPP.|.ppnppnppPP.|.ppnppnppPP.|.ppnnnnppPP.|.ppppppppPP.|..PPPPPPPP..|............",
  can: "............|..WWWWWWWW..|.WwwwwwwwwW.|.WWWWWWWWWW.|.rrrrrrrrRR.|.rryyyyrrRR.|.ryyyyyyrRR.|.rryyyyrrRR.|.rrrrrrrrRR.|.WWWWWWWWWW.|..WWWWWWWW..|............",
  bottle: ".....GG.....|.....NN.....|.....yY.....|.....yY.....|....yyyY....|...yyyyyY...|...wwwwwW...|...wGGGwW...|...wGGGwW...|...wwwwwW...|...yyyyyY...|...YYYYYY...",
  jar: "............|...rrrrrr...|...RRRRRR...|....WWWW....|..oooooooO..|..wwwwwwwW..|..wrrwrrwW..|..wwrrrwwW..|..wwwwwwwW..|..oooooooO..|...OOOOOO...|............",
  spice: "............|....kkkk....|....kkkk....|...WWWWWW...|...wwwwwW...|...oooooO...|...oOoooO...|...oooOoO...|...oOoooO...|...oooooO...|...OOOOOO...|............",
  beans: "............|............|..n.nn.n.n..|.nnnnnnnnnn.|.nNnnNnnNnn.|wwwwwwwwwwww|gggggggggggG|.ggggggggGG.|.ggggggggGG.|..ggggggGG..|....GGGG....|............",
  sweet: "............|..NNNNNNNN..|..NnnNNnnN..|..NnnNNnnN..|..NNNNNNNN..|..NnnNNnnN..|.rrrrrrrrRR.|.rryyyyrrRR.|.rrrrrrrrRR.|.rrrrrrrrRR.|.RRRRRRRRRR.|............",
  ice: "............|.....bb.....|.b...bb...b.|..bb.bb.bb..|...bbbbbb...|.bbbbwwbbbb.|.BBbbwwbbBB.|...bbbbbb...|..BB.bb.BB..|.B...BB...B.|.....BB.....|............",
  soda: "............|...WWWWWW...|..WwwwwwwW..|..rrrrrrRR..|..rrrrrrRR..|..rwwwrrRR..|..rrwwwwRR..|..rrrrrrRR..|..rrrrrrRR..|..rrrrrrRR..|...WWWWWW...|............",
  coffee: "...W..W.....|....W..W....|...W..W.....|............|.wwwwwwww...|.wNNNNNNwWW.|.wwwwwwww.W.|.wwwwwwwW.W.|.wwwwwwwWWW.|..wwwwwW....|..WWWWWW....|............",
  roll: "............|...wwwwwwww.|..wWWwwwwwwW|.wWwwWwwwwwW|.wWNNWwwwwwW|.wWNNWwwwwwW|.wWwwWwwwwwW|..wWWwwwwwwW|...wwwwwwwWW|.......wwwwW|.......wwwwW|........WWWW",
  spray: "............|..rrrrr.....|.rrrrrrr....|....rr.r....|....ww......|...bbbb.....|..bbbbbB....|..bwwwbB....|..bwwwbB....|..bbbbbB....|..bbbbbB....|..BBBBBB....",
  house: "............|.....rr.....|....rrrr....|...rrrrrr...|..rrrrrrrr..|.RRRRRRRRRR.|..wwwwwwww..|..wbbwwnnw..|..wbbwwnnw..|..wwwwwnnw..|..WWWWWNNW..|............",
  crate: "............|............|..g..oo..r..|.ggg.oo.rrr.|.gggooo.rrr.|nnnnnnnnnnnn|nNnnnnnnnnNn|NNNNNNNNNNNN|nnnnnnnnnnnn|nNnnnnnnnnNn|NNNNNNNNNNNN|............",
  soup: "....W..W....|...W..W.....|....W..W....|............|WooooooooooW|woogooroogoW|wwwwwwwwwwwW|.wwwwwwwwwW.|.rrrrrrrrrR.|..wwwwwwwW..|....WWWW....|............",
  curry: "....W..W....|...W..W.....|....W..W....|............|WyyyyyyywwwW|wyoyyoyywwwW|wwwwwwwwwwwW|.wwwwwwwwwW.|.GGGGGGGGGG.|..wwwwwwwW..|....WWWW....|............",
  avocado: "............|......GGG...|.....GgggG..|....GglllgG.|...GgllllgG.|..GgllnnlgG.|..GglnnNNgG.|..GglnnNNgG.|..GgllNNlgG.|...GglllgG..|....GGGGG...|............",
  smoothie: "........r...|.......r....|......r.....|..WWWWWWWW..|..wvvvvvwW..|..vvvvvvvV..|..vwvvvvvV..|..vwvvvvvV..|...vvvvvV...|...vvvvvV...|...VVVVVV...|............",
  oats: "............|......ww....|..rr.oyyo...|.PnPrPnPyP..|PnPPnPrPnPPn|WWWWWWWWWWWW|bbbbbbbbbbbB|.bwbbbbbbB..|.bwbbbbbbB..|..bbbbbbB...|...BBBBB....|............",
  crepe: "............|............|......rr....|....yrRry...|..PPPyyPPP..|.pppppppppP.|..PPPPPPPP..|.pppppppppP.|..PPPPPPPP..|WwwwwwwwwwwW|..WWWWWWWW..|............",
}
export type Sprite = keyof typeof ART

export const toPaths = (name: Sprite): [string, string][] => {
  const by = new Map<string, string>()
  ART[name].split("|").forEach((row, y) => {
    for (const m of row.matchAll(/([a-zA-Z])\1*/g)) by.set(m[1], (by.get(m[1]) ?? "") + `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)
  })
  return [...by].map(([c, d]) => [COLORS[c], d])
}
export const SPRITES = Object.keys(ART) as Sprite[]

const NAMES: [Sprite, string][] = [
  ["carrot", "carotte"], ["broccoli", "brocoli,chou fleur"], ["lemon", "citron,mangue,melon"],
  ["fish", "saumon,salmon,tuna,poisson,thon,cabillaud,colin,truite,sardine,crevette,moule"], ["egg", "oeuf,omelette,egg"],
  ["cheese", "fromage,emmental,gruyere,comte,parmesan,mozzarella,feta,chevre,camembert,raclette,gratin,quiche"],
  ["pasta", "spaghetti,pate,penne,tagliatelle,macaroni,coquillette,lasagne,nouille,pasta"], ["rice", "riz,risotto,semoule,quinoa,boulgour,rice,galette de riz"],
  ["coconut", "coco,lait de coco,creme de coco"],
  ["tomato", "tomate,tomate cerise,radi,poivron,ratatouille"], ["onion", "oignon,echalote"], ["garlic", "ail"], ["potato", "pomme de terre,patate douce,patate,navet,puree"],
  ["apple", "pomme,peche,fruit rouge,cerise,fraise,framboise,fruit"], ["banana", "banane"], ["avocado", "avocat"], ["leaf", "salade,laitue,roquette,epinard,chou,endive,mache,artichaut"],
  ["cucumber", "concombre,courgette,cornichon"], ["leek", "poireau,celeri,fenouil,asperge"], ["mushroom", "champignon"],
  ["herb", "persil,basilic,coriandre,menthe,ciboulette,thym,aneth,herbe,laurier,origan"],
  ["chicken", "poulet,dinde,canard,chicken,turkey"], ["steak", "boeuf,beef,steak,viande,porc,veau,agneau,jambon,lardon,saucisse,bacon,chorizo,merguez,burger"],
  ["milk", "lait"], ["butter", "beurre,margarine,tofu"], ["yogurt", "yaourt,creme,skyr,fromage blanc,mascarpone,ricotta,compote,cottage cheese"],
  ["bread", "pain,baguette,brioche,croissant,sandwich,tortilla,wrap,toast"], ["bag", "farine,sucre,levure,maizena,cereale,flocon,avoine,whey,granola,muesli"],
  ["can", "tomate concassee,tomate pelee,concentre de tomate,mais,conserve,boite"], ["bottle", "huile,vinaigre,vin,sirop,sauce soja"],
  ["jar", "confiture,miel,moutarde,mayonnaise,ketchup,sauce,passata,sauce teriyaki,sauce tomate,pesto,pate a tartiner,beurre de cacahuete"],
  ["spice", "sel,poivre,curry,cumin,paprika,curcuma,epice,piment,herbe de provence,bouillon,cannelle"],
  ["beans", "lentille,poi chiche,haricot,petit pois,feve,chili,edamame"], ["sweet", "chocolat,cacao,biscuit,gateau,bonbon,brownie,cookie"],
  ["ice", "glace,glacon,surgele,sorbet"], ["soda", "soda,coca,biere,jus,limonade,eau"], ["coffee", "cafe,the,tisane"],
  ["roll", "papier toilette,essuie tout,mouchoir"], ["spray", "lessive,liquide vaisselle,savon,shampoing,nettoyant,javel,eponge,dentifrice,gel douche"],
]
const DISHES: [Sprite, string][] = [["soup", "soupe,veloute,potage"], ["curry", "curry,dahl,tajine,couscous"], ["crepe", "crepe,pancake,galette,gaufre"], ["smoothie", "smoothie,milkshake"], ["oats", "oat,porridge,muesli,granola,yoghurt,yogurt"], ["curry", "burrito,rice bowl,poke"], ["bread", "sandwich"]]
const table = (l: [Sprite, string][]) => l.flatMap(([s, w]) => w.split(",").map((x) => ({ s, w: "-" + slug(x) + "-" })))
const FOODS = table(NAMES), PLATES = table(DISHES)

function find(name: string, words: typeof FOODS): Sprite | null {
  const t = "-" + slug(name) + "-"
  let best: { p: number; l: number; s: Sprite } | null = null
  for (const { s, w } of words) {
    const p = t.indexOf(w)
    if (p >= 0 && (!best || p < best.p || (p === best.p && w.length > best.l))) best = { p, l: w.length, s }
  }
  return best && best.s
}
const BY_AISLE: Sprite[] = ["leaf", "steak", "yogurt", "bread", "can", "sweet", "ice", "soda", "spray", "crate"]
/** Le dessin d'un article ; à défaut, celui de son rayon. */
export const foodSprite = (name: string, aisle = aisleOf(name)): Sprite => find(name, FOODS) ?? BY_AISLE[AISLES.indexOf(aisle)] ?? "crate"
export const dishSprite = (name: string): Sprite => find(name, PLATES) ?? find(name, FOODS) ?? "pot"
