import { parseLine, slug } from "./food"
import type { Ingredient, Recipe } from "./types"

/* Idées de plats pour une personne. Une idée n'entre dans « Mes recettes » que si un menu l'utilise. */
const TEXT = `Porridge pomme cannelle|Petit déjeuner|10|60 g flocons d’avoine;250 ml lait;1 pomme;10 g miel;1 pincée cannelle|Chauffe les flocons dans le lait 5 minutes en remuant.;Ajoute la pomme coupée en dés et la cannelle.;Termine avec le miel.
Tartines avocat et œufs|Petit déjeuner|10|2 tranches pain complet;½ avocat;2 œufs|Fais griller le pain.;Cuis les œufs au plat ou mollets.;Écrase l’avocat sur le pain, sale, poivre et ajoute les œufs.
Skyr, fruits rouges et amandes|Petit déjeuner|5|250 g skyr;100 g fruits rouges;20 g amandes;10 g miel|Verse le skyr dans un bol.;Ajoute les fruits rouges et les amandes.;Termine avec le miel.
Omelette aux épinards|Petit déjeuner|10|3 œufs;80 g épinards;1 tranche pain complet;5 g huile d’olive|Fais tomber les épinards 2 minutes dans l’huile.;Verse les œufs battus, sale et poivre.;Sers avec le pain grillé.
Bol banane coco|Petit déjeuner|5|1 banane;100 g fruits rouges;120 ml lait de coco;20 g amandes|Mixe la banane avec le lait de coco.;Verse dans un bol.;Ajoute les fruits rouges et les amandes.
Tartines cacahuète banane|Petit déjeuner|5|2 tranches pain complet;25 g beurre de cacahuète;1 banane|Fais griller le pain.;Étale le beurre de cacahuète.;Ajoute la banane en rondelles.
Tofu brouillé à la tomate|Petit déjeuner|10|150 g tofu;1 tomate;1 tranche pain complet;5 g huile d’olive;1 pincée curcuma|Émiette le tofu et fais-le dorer dans l’huile avec le curcuma.;Ajoute la tomate en dés, cuis 3 minutes.;Sale, poivre et sers avec le pain.
Pomme et amandes|En-cas|2|1 pomme;25 g amandes|Coupe la pomme et sers avec les amandes.
Houmous et carottes|En-cas|5|60 g houmous;2 carottes|Épluche les carottes et coupe-les en bâtonnets.;Sers avec le houmous.
Skyr et kiwi|En-cas|3|200 g skyr;1 kiwi|Coupe le kiwi et mélange-le au skyr.
Œufs durs et tomates cerises|En-cas|12|2 œufs;150 g tomates cerises|Cuis les œufs 10 minutes dans l’eau bouillante.;Écale-les et sers avec les tomates.
Banane beurre de cacahuète|En-cas|2|1 banane;15 g beurre de cacahuète|Coupe la banane et ajoute le beurre de cacahuète dessus.
Poire et chocolat noir|En-cas|2|1 poire;20 g chocolat noir|Coupe la poire et sers avec le chocolat.
Dahl de lentilles corail|Plat|30|80 g lentilles corail;100 ml lait de coco;150 g tomates concassées;½ oignon;50 g riz basmati;1 c. à c. curry|Fais revenir l’oignon avec le curry.;Ajoute les lentilles rincées, les tomates, le lait de coco et 150 ml d’eau.;Laisse mijoter 20 minutes.;Sers avec le riz cuit.
Chili végétarien|Plat|30|150 g haricots rouges;60 g riz;150 g tomates concassées;50 g maïs;½ poivron;1 c. à c. cumin;5 g huile d’olive|Fais revenir le poivron en dés dans l’huile avec le cumin.;Ajoute les tomates, les haricots et le maïs.;Laisse mijoter 15 minutes et sers avec le riz cuit.
Tofu sauté, riz et brocoli|Plat|25|150 g tofu;80 g riz;150 g brocoli;10 g sauce soja;10 g huile de sésame|Cuis le riz, et le brocoli 5 minutes à la vapeur.;Fais dorer le tofu en cubes dans l’huile.;Ajoute la sauce soja et le brocoli, puis sers avec le riz.
Pâtes crevettes et courgette|Plat|20|90 g pâtes;150 g crevettes;1 courgette;1 gousse ail;10 g huile d’olive|Cuis les pâtes selon le paquet.;Fais revenir la courgette et l’ail dans l’huile 6 minutes.;Ajoute les crevettes et cuis-les jusqu’à ce qu’elles soient roses et opaques.;Mélange avec les pâtes.
Cabillaud, pommes de terre et haricots verts|Plat|35|180 g cabillaud;300 g pommes de terre;150 g haricots verts;10 g huile d’olive;½ citron|Cuis les pommes de terre 20 minutes à l’eau, et les haricots 8 minutes.;Enfourne le cabillaud 12 minutes à 200 °C avec l’huile et le citron.;Sers ensemble.
Bol quinoa, poulet et avocat|Plat|25|70 g quinoa;150 g blanc de poulet;½ avocat;100 g tomates cerises;5 g huile d’olive|Cuis le quinoa selon le paquet.;Fais dorer le poulet en morceaux jusqu’à ce qu’il soit cuit à cœur.;Assemble avec l’avocat et les tomates.
Couscous de légumes aux pois chiches|Plat|30|80 g semoule;130 g pois chiches;1 carotte;½ courgette;150 g tomates concassées;5 g huile d’olive|Fais revenir la carotte et la courgette dans l’huile.;Ajoute les tomates, les pois chiches et un verre d’eau, puis cuis 20 minutes.;Sers sur la semoule gonflée à l’eau chaude.
Filet mignon de porc, pommes de terre et carottes|Plat|40|170 g filet mignon de porc;300 g pommes de terre;2 carottes;10 g huile d’olive;1 c. à c. moutarde|Préchauffe le four à 200 °C.;Enfourne les légumes en morceaux avec l’huile 15 minutes.;Ajoute le porc badigeonné de moutarde et cuis encore 25 minutes, jusqu’à ce qu’il soit cuit à cœur.
Steak, patate douce et salade|Plat|35|150 g steak de bœuf;300 g patate douce;60 g salade;10 g huile d’olive|Enfourne la patate douce en cubes 25 minutes à 200 °C avec la moitié de l’huile.;Cuis le steak à la poêle.;Sers avec la salade et le reste d’huile.
Wraps dinde et avocat|Plat|15|2 tortillas;130 g escalope de dinde;½ avocat;1 tomate;40 g salade|Fais dorer la dinde en lamelles jusqu’à ce qu’elle soit cuite à cœur.;Réchauffe les tortillas.;Garnis avec la dinde, l’avocat, la tomate et la salade, puis roule.
Risotto aux champignons|Plat|35|90 g riz;200 g champignons;½ oignon;25 g parmesan;10 g huile d’olive|Fais revenir l’oignon et les champignons dans l’huile.;Ajoute le riz, puis de l’eau chaude louche par louche pendant 18 minutes.;Hors du feu, ajoute le parmesan.
Pâtes tomate mozzarella|Plat|20|100 g pâtes;200 g passata;80 g mozzarella;5 g huile d’olive;basilic|Cuis les pâtes selon le paquet.;Réchauffe la passata avec l’huile 10 minutes.;Mélange, puis ajoute la mozzarella et le basilic.
Saumon, quinoa et épinards|Plat|25|150 g saumon;70 g quinoa;150 g épinards;½ citron;5 g huile d’olive|Cuis le quinoa selon le paquet.;Fais tomber les épinards dans l’huile.;Cuis le saumon à la poêle et sers avec le citron.
Bol pois chiches et légumes|Plat|25|150 g pois chiches;60 g quinoa;1 carotte;½ avocat;60 g salade;10 g huile d’olive;½ citron|Cuis le quinoa selon le paquet.;Fais dorer les pois chiches égouttés dans l’huile.;Assemble avec la carotte râpée, l’avocat, la salade et le citron.
Fajitas de bœuf aux poivrons|Plat|20|2 tortillas;150 g bœuf haché 5 %;1 poivron;½ oignon;5 g huile d’olive;1 c. à c. paprika|Fais revenir le poivron et l’oignon dans l’huile.;Ajoute le bœuf et le paprika, et cuis bien la viande.;Garnis les tortillas.
Dinde, riz et haricots verts|Plat|25|160 g escalope de dinde;90 g riz;200 g haricots verts;10 g huile d’olive;1 gousse ail|Cuis le riz, et les haricots 8 minutes à l’eau.;Fais dorer la dinde dans l’huile avec l’ail jusqu’à ce qu’elle soit cuite à cœur.;Sers ensemble.`
export const BANK = new Map<string, Recipe>(TEXT.split("\n").map((l) => {
  const [name, cat, min, ing, steps] = l.split("|")
  return ["idee-" + slug(name), { name, cat, minutes: +min, servings: 1, fav: false, ingredients: ing.split(";").map(parseLine).filter((i): i is Ingredient => !!i), steps: steps.split(";") }]
}))
