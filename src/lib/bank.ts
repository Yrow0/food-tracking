import { parseLine, slug } from "./food"
import type { Ingredient, Recipe } from "./types"

/* Idées de plats pour une personne : nom | type | minutes, puis les ingrédients, puis une étape par ligne. */
const TEXT = `# Porridge pomme cannelle | Petit déjeuner | 10
60 g flocons d’avoine; 250 ml lait; 1 pomme; 10 g miel; 1 pincée cannelle
- Lave la pomme, retire le cœur et coupe-la en dés d’environ 1 cm. Garde la peau, elle tient bien à la cuisson.
- Verse les flocons et le lait froid dans une petite casserole avec une pincée de sel. Partir à froid rend le porridge plus crémeux.
- Chauffe à feu moyen en remuant souvent. Dès les premiers frémissements, baisse à feu doux.
- Ajoute les deux tiers de la pomme et la cannelle, puis cuis 4 à 5 minutes. C’est prêt quand la cuillère laisse une trace au fond.
- Laisse reposer 1 minute hors du feu : le porridge épaissit encore. S’il est trop ferme, détends-le avec un peu de lait.
- Sers avec le reste de pomme crue pour le croquant et le miel en filet.

# Tartines avocat et œufs | Petit déjeuner | 10
2 tranches pain complet; ½ avocat; 2 œufs
- Porte une petite casserole d’eau à ébullition. Plonge les œufs avec une cuillère et cuis-les 6 minutes pour un jaune coulant, 9 minutes pour un jaune pris.
- Passe-les aussitôt sous l’eau froide 1 minute, puis écale-les.
- Pendant ce temps, fais griller le pain pour qu’il reste croustillant sous l’avocat.
- Écrase la chair de l’avocat à la fourchette avec du sel, du poivre et, si tu en as, quelques gouttes de citron.
- Étale l’avocat sur le pain chaud, pose les œufs coupés en deux et poivre. Mange tout de suite.

# Skyr, fruits rouges et amandes | Petit déjeuner | 5
250 g skyr; 100 g fruits rouges; 20 g amandes; 10 g miel
- Si les fruits sont surgelés, laisse-les décongeler une nuit au réfrigérateur, ou 1 minute au micro-ondes. Garde leur jus.
- Hache grossièrement les amandes. Pour plus de goût, fais-les dorer 3 minutes à sec dans une poêle à feu moyen, en remuant.
- Fouette le skyr quelques secondes dans un bol pour le rendre onctueux.
- Ajoute les fruits et leur jus, puis les amandes au dernier moment pour qu’elles restent croquantes.
- Termine avec le miel en filet.

# Omelette aux épinards | Petit déjeuner | 10
3 œufs; 80 g épinards; 1 tranche pain complet; 5 g huile d’olive
- Lave les épinards et égoutte-les bien : trop d’eau détremperait l’omelette.
- Fais chauffer la moitié de l’huile à feu moyen et ajoute les épinards. Remue 2 minutes, jusqu’à ce qu’ils aient fondu, puis presse-les pour chasser l’eau.
- Bats les œufs à la fourchette avec du sel et du poivre, sans les faire mousser.
- Essuie la poêle, remets le reste d’huile et verse les œufs à feu moyen. Ramène les bords vers le centre en inclinant la poêle, pendant 2 minutes.
- Quand le dessus est encore légèrement brillant, répartis les épinards et plie l’omelette. Laisse 1 minute de plus si tu l’aimes bien cuite.
- Sers avec le pain grillé.

# Bol banane coco | Petit déjeuner | 5
1 banane; 100 g fruits rouges; 120 ml lait de coco; 20 g amandes
- Secoue la boîte de lait de coco avant de l’ouvrir, car la crème remonte à la surface.
- Mixe la banane avec le lait de coco 30 secondes, jusqu’à obtenir une crème lisse. Une banane congelée en rondelles donne une texture de glace.
- Verse dans un bol et ajoute les fruits rouges.
- Hache les amandes et parsème-les juste avant de manger.

# Tartines cacahuète banane | Petit déjeuner | 5
2 tranches pain complet; 25 g beurre de cacahuète; 1 banane
- Fais griller le pain jusqu’à ce qu’il soit bien doré.
- Étale le beurre de cacahuète pendant que le pain est chaud : il fond un peu et s’étale mieux.
- Coupe la banane en rondelles de 5 mm et recouvre les tartines.
- Ajoute une petite pincée de sel ou de cannelle pour relever le goût.

# Tofu brouillé à la tomate | Petit déjeuner | 10
150 g tofu; 1 tomate; 1 tranche pain complet; 5 g huile d’olive; 1 pincée curcuma
- Égoutte le tofu et presse-le 2 minutes dans du papier absorbant. Émiette-le à la main en morceaux irréguliers, comme des œufs brouillés.
- Coupe la tomate en dés et retire l’excès de jus.
- Chauffe l’huile à feu moyen-vif, ajoute le tofu et laisse-le dorer 4 minutes en remuant peu.
- Ajoute le curcuma, du sel et du poivre, puis mélange pour colorer tout le tofu.
- Ajoute la tomate et cuis 3 minutes. Le mélange doit rester moelleux : verse une cuillère d’eau s’il sèche.
- Sers sur le pain grillé.

# Pomme et amandes | En-cas | 2
1 pomme; 25 g amandes
- Lave la pomme, coupe-la en quartiers et retire le cœur.
- Sers avec les amandes. Si tu l’emportes, frotte les quartiers avec un peu de citron pour qu’ils ne noircissent pas.

# Houmous et carottes | En-cas | 5
60 g houmous; 2 carottes
- Épluche les carottes et coupe-les en bâtonnets de la taille d’un doigt.
- Pour qu’elles soient très croquantes, laisse-les 5 minutes dans l’eau glacée, puis sèche-les.
- Mélange le houmous avec un peu de paprika ou de citron si tu aimes, et sers à côté.

# Skyr et kiwi | En-cas | 3
200 g skyr; 1 kiwi
- Coupe le kiwi en deux et récupère la chair à la cuillère, ou épluche-le et coupe-le en dés.
- Mélange le skyr pour l’assouplir et ajoute le kiwi. Mange-le aussitôt : le kiwi rend les laitages amers quand il attend.

# Œufs durs et tomates cerises | En-cas | 12
2 œufs; 150 g tomates cerises
- Porte une casserole d’eau à ébullition, plonge doucement les œufs et cuis-les 10 minutes à petits bouillons.
- Refroidis-les 3 minutes dans l’eau très froide : la coquille se retire plus facilement.
- Écale-les, coupe-les en deux, sale et poivre.
- Sers avec les tomates lavées. Dans leur coquille, les œufs durs se gardent 3 jours au réfrigérateur.

# Banane beurre de cacahuète | En-cas | 2
1 banane; 15 g beurre de cacahuète
- Coupe la banane en rondelles épaisses.
- Dépose une pointe de beurre de cacahuète sur chacune. S’il est trop dur, chauffe-le 10 secondes au micro-ondes.

# Poire et chocolat noir | En-cas | 2
1 poire; 20 g chocolat noir
- Choisis une poire mûre : elle cède légèrement près de la queue. Lave-la et coupe-la en quartiers.
- Sers avec le chocolat en carrés, ou fais-le fondre 30 secondes au micro-ondes pour y tremper la poire.

# Dahl de lentilles corail | Plat | 30
80 g lentilles corail; 100 ml lait de coco; 150 g tomates concassées; ½ oignon; 50 g riz basmati; 1 c. à c. curry
- Rince les lentilles dans une passoire jusqu’à ce que l’eau soit claire, pour éviter la mousse. Émince l’oignon.
- Fais revenir l’oignon 5 minutes à feu moyen avec un peu d’eau ou de lait de coco, jusqu’à ce qu’il soit translucide.
- Ajoute le curry et remue 30 secondes : la chaleur développe son parfum. Ne le laisse pas brûler.
- Ajoute les lentilles, les tomates et le reste du lait de coco. Recouvre d’eau d’environ 2 cm.
- Laisse mijoter 18 à 20 minutes à feu doux en remuant de temps en temps. Les lentilles doivent se défaire. Rajoute un peu d’eau si ça accroche.
- Pendant ce temps, rince le riz et cuis-le selon le paquet, puis laisse-le reposer 5 minutes à couvert.
- Sale le dahl en fin de cuisson et sers-le sur le riz.

# Chili végétarien | Plat | 30
150 g haricots rouges; 60 g riz; 150 g tomates concassées; 50 g maïs; ½ poivron; 1 c. à c. cumin; 5 g huile d’olive
- Rince et égoutte les haricots et le maïs. Coupe le poivron en petits dés.
- Fais chauffer l’huile à feu moyen et cuis le poivron 5 minutes, jusqu’à ce qu’il soit tendre.
- Ajoute le cumin et remue 30 secondes.
- Ajoute les tomates, les haricots et le maïs avec un petit fond d’eau. Sale et ajoute du piment selon ton goût.
- Laisse mijoter 15 à 20 minutes à feu doux. Écrase quelques haricots contre le bord pour épaissir la sauce.
- Cuis le riz pendant ce temps et sers le chili dessus.

# Tofu sauté, riz et brocoli | Plat | 25
150 g tofu; 80 g riz; 150 g brocoli; 10 g sauce soja; 10 g huile de sésame
- Emballe le tofu dans du papier absorbant et pose un poids dessus 10 minutes : bien sec, il dore mieux. Coupe-le en cubes de 2 cm.
- Lance la cuisson du riz selon le paquet.
- Coupe le brocoli en petits bouquets et cuis-les 5 minutes à la vapeur. Ils doivent rester bien verts et un peu fermes.
- Chauffe l’huile dans une grande poêle à feu vif. Dépose le tofu sans le superposer et laisse-le 3 minutes sans y toucher, puis retourne-le et dore les autres faces.
- Ajoute le brocoli et la sauce soja, et remue 1 minute pour enrober.
- Goûte avant de saler, car la sauce soja l’est déjà. Sers sur le riz.

# Pâtes crevettes et courgette | Plat | 20
90 g pâtes; 150 g crevettes; 1 courgette; 1 gousse ail; 10 g huile d’olive
- Si les crevettes sont surgelées, décongèle-les au réfrigérateur. Sèche-les avec du papier absorbant.
- Coupe la courgette en demi-rondelles fines et hache l’ail.
- Cuis les pâtes dans une grande casserole d’eau salée, 1 minute de moins que le paquet. Garde un petit verre d’eau de cuisson.
- Fais revenir la courgette dans la moitié de l’huile à feu vif, 6 minutes, jusqu’à ce qu’elle soit dorée. Réserve-la.
- Baisse à feu moyen, ajoute le reste d’huile, l’ail et les crevettes crues. Cuis 1 à 2 minutes par face : elles sont prêtes quand elles sont roses et opaques partout.
- Remets la courgette, ajoute les pâtes et un peu d’eau de cuisson, puis mélange 1 minute pour lier. Poivre et sers.

# Cabillaud, pommes de terre et haricots verts | Plat | 35
180 g cabillaud; 300 g pommes de terre; 150 g haricots verts; 10 g huile d’olive; ½ citron
- Préchauffe le four à 200 °C. Épluche les pommes de terre et coupe-les en morceaux égaux pour qu’ils cuisent en même temps.
- Mets-les dans une casserole d’eau froide salée, porte à ébullition et compte 15 à 20 minutes. La pointe d’un couteau doit s’enfoncer sans résistance.
- Équeute les haricots et ajoute-les dans la même eau pour les 8 dernières minutes.
- Sèche le cabillaud, pose-le dans un petit plat, sale, poivre et arrose avec la moitié de l’huile et un peu de citron.
- Enfourne 10 à 12 minutes. Le poisson est cuit quand sa chair est opaque et se détache en gros pétales.
- Égoutte les légumes, assaisonne-les avec le reste d’huile et de citron, et sers.

# Bol quinoa, poulet et avocat | Plat | 25
70 g quinoa; 150 g blanc de poulet; ½ avocat; 100 g tomates cerises; 5 g huile d’olive
- Rince le quinoa dans une passoire fine pour retirer son amertume. Cuis-le 12 minutes dans deux fois son volume d’eau salée, puis laisse-le gonfler 5 minutes à couvert.
- Coupe le poulet en morceaux de 2 à 3 cm, sale et poivre.
- Chauffe l’huile à feu moyen-vif et dore le poulet 7 à 8 minutes en le retournant. Coupe le plus gros morceau : l’intérieur doit être blanc, sans trace rosée, soit 74 °C à cœur.
- Coupe les tomates en deux et l’avocat en lamelles.
- Aère le quinoa à la fourchette et dispose le tout dans un bol. Un trait de citron ou de vinaigre relève bien l’ensemble.

# Couscous de légumes aux pois chiches | Plat | 30
80 g semoule; 130 g pois chiches; 1 carotte; ½ courgette; 150 g tomates concassées; 5 g huile d’olive
- Épluche la carotte et coupe-la en bâtonnets. Coupe la courgette en gros morceaux, car elle cuit plus vite. Rince les pois chiches.
- Chauffe l’huile à feu moyen et fais revenir la carotte 5 minutes.
- Ajoute les tomates, du sel et des épices à couscous ou du cumin si tu en as. Recouvre d’eau à hauteur, puis laisse mijoter 10 minutes à couvert.
- Ajoute la courgette et les pois chiches, et cuis encore 10 minutes. Les légumes doivent être tendres sans s’écraser.
- Verse la semoule dans un bol, recouvre-la d’eau bouillante salée à 1 cm au-dessus et couvre 5 minutes. Égrène à la fourchette.
- Sers la semoule avec les légumes et beaucoup de bouillon.

# Filet mignon de porc, pommes de terre et carottes | Plat | 45
170 g filet mignon de porc; 300 g pommes de terre; 2 carottes; 10 g huile d’olive; 1 c. à c. moutarde
- Sors la viande du réfrigérateur et préchauffe le four à 200 °C.
- Coupe les pommes de terre en cubes de 2 cm et les carottes en rondelles épaisses. Mélange-les avec la moitié de l’huile, du sel et du poivre, sur une seule couche.
- Enfourne les légumes 15 minutes.
- Pendant ce temps, dore le porc de tous les côtés dans une poêle avec le reste d’huile, 4 minutes à feu vif, puis badigeonne-le de moutarde.
- Pose-le sur les légumes et cuis encore 18 à 22 minutes. Vise 68 à 70 °C au centre : la viande est juste rosée et son jus est clair.
- Laisse reposer la viande 5 minutes sous une feuille d’aluminium avant de la trancher, pour qu’elle garde son jus.

# Steak, patate douce et salade | Plat | 35
150 g steak de bœuf; 300 g patate douce; 60 g salade; 10 g huile d’olive
- Préchauffe le four à 200 °C. Sors le steak du réfrigérateur pour qu’il cuise plus régulièrement.
- Coupe la patate douce en cubes de 2 cm, mélange-les avec la moitié de l’huile, du sel et du paprika si tu en as.
- Étale-les sans les superposer et enfourne 25 minutes. Retourne-les à mi-cuisson.
- Sèche le steak et sale-le. Chauffe une poêle à feu vif et cuis-le environ 2 minutes par face pour une viande saignante, 3 minutes pour une viande à point. L’épaisseur change beaucoup le temps.
- Laisse-le reposer 3 minutes sur une assiette. Un steak haché, lui, doit être cuit jusqu’au centre.
- Assaisonne la salade avec le reste d’huile et un peu de vinaigre, et sers.

# Wraps dinde et avocat | Plat | 15
2 tortillas; 130 g escalope de dinde; ½ avocat; 1 tomate; 40 g salade
- Coupe la dinde en lamelles d’1 cm, sale, poivre et ajoute une épice que tu aimes.
- Cuis-la 5 à 6 minutes à feu moyen-vif dans une poêle antiadhésive. Il ne doit plus rester de rose au centre.
- Écrase l’avocat avec un peu de sel et coupe la tomate en petits dés en retirant le jus.
- Réchauffe les tortillas 20 secondes par face dans une poêle sèche : elles se roulent alors sans craquer.
- Étale l’avocat, puis la salade, la tomate et la dinde, en laissant 3 cm libres sur les bords.
- Replie les côtés vers l’intérieur et roule en serrant. Coupe en deux.

# Risotto aux champignons | Plat | 35
90 g riz; 200 g champignons; ½ oignon; 25 g parmesan; 10 g huile d’olive
- Prends si possible un riz rond, comme l’arborio. Ne le rince pas : son amidon rend le risotto crémeux.
- Garde une casserole d’eau chaude salée ou de bouillon sur le feu, environ quatre fois le volume du riz.
- Nettoie et émince les champignons. Dore-les 6 minutes à feu vif dans la moitié de l’huile, jusqu’à ce que leur eau soit évaporée. Réserve-les.
- Dans la même casserole, fais fondre l’oignon haché avec le reste d’huile 4 minutes à feu moyen.
- Ajoute le riz et remue 2 minutes, jusqu’à ce que les grains soient nacrés sur les bords.
- Verse une louche de liquide chaud et remue. Quand elle est absorbée, ajoute la suivante, pendant 17 à 19 minutes. Le riz doit être fondant avec un cœur légèrement ferme.
- Hors du feu, ajoute le parmesan et les champignons. Couvre 2 minutes, poivre et sers aussitôt.

# Pâtes tomate mozzarella | Plat | 20
100 g pâtes; 200 g passata; 80 g mozzarella; 5 g huile d’olive; basilic
- Égoutte la mozzarella, déchire-la en morceaux et laisse-la à température ambiante.
- Verse la passata et l’huile dans une petite casserole avec du sel et une pincée de sucre si elle est acide. Laisse mijoter 10 minutes à feu doux pour la concentrer.
- Cuis les pâtes dans une grande quantité d’eau salée, 1 minute de moins que le paquet. Garde un petit verre d’eau de cuisson.
- Verse les pâtes dans la sauce avec 2 cuillères d’eau de cuisson et mélange 1 minute à feu moyen.
- Hors du feu, ajoute la mozzarella : elle doit s’attendrir sans devenir filandreuse.
- Termine avec les feuilles de basilic déchirées à la main.

# Saumon, quinoa et épinards | Plat | 25
150 g saumon; 70 g quinoa; 150 g épinards; ½ citron; 5 g huile d’olive
- Rince le quinoa et cuis-le 12 minutes dans deux fois son volume d’eau salée. Laisse-le reposer 5 minutes à couvert.
- Sèche bien le saumon et sale-le : une peau sèche devient croustillante.
- Chauffe une poêle à feu moyen-vif avec la moitié de l’huile. Pose le saumon côté peau, appuie 10 secondes et cuis 4 à 5 minutes.
- Retourne-le et laisse 2 minutes. La chair doit être opaque et se détacher à la fourchette.
- Retire le saumon, puis fais tomber les épinards 2 minutes dans la même poêle avec le reste d’huile. Presse-les pour retirer l’eau.
- Sers le tout avec du jus de citron.

# Bol pois chiches et légumes | Plat | 25
150 g pois chiches; 60 g quinoa; 1 carotte; ½ avocat; 60 g salade; 10 g huile d’olive; ½ citron
- Rince le quinoa et cuis-le 12 minutes dans deux fois son volume d’eau salée, puis laisse-le gonfler 5 minutes.
- Rince les pois chiches et sèche-les soigneusement dans un torchon : l’humidité les empêche de croustiller.
- Dore-les 8 minutes à feu moyen-vif dans la moitié de l’huile en secouant la poêle. Ajoute du paprika ou du cumin en fin de cuisson.
- Râpe la carotte et coupe l’avocat.
- Fouette le jus de citron avec le reste d’huile, du sel et du poivre.
- Dispose la salade, le quinoa et les légumes, ajoute les pois chiches chauds et arrose de sauce.

# Fajitas de bœuf aux poivrons | Plat | 20
2 tortillas; 150 g bœuf haché 5 %; 1 poivron; ½ oignon; 5 g huile d’olive; 1 c. à c. paprika
- Coupe le poivron en lanières et l’oignon en demi-lunes d’épaisseur égale.
- Chauffe l’huile à feu vif et saisis les légumes 6 minutes. Ils doivent colorer tout en restant un peu croquants. Réserve-les.
- Dans la même poêle, émiette le bœuf et laisse-le dorer 2 minutes sans remuer. Continue 4 à 5 minutes, jusqu’à ce qu’il ne reste plus de rose.
- Ajoute le paprika, du sel et une cuillère d’eau pour décoller les sucs, puis remets les légumes 1 minute.
- Réchauffe les tortillas 20 secondes par face dans une poêle sèche.
- Garnis, plie et ajoute un peu de citron vert ou de yaourt si tu en as.

# Dinde, riz et haricots verts | Plat | 25
160 g escalope de dinde; 90 g riz; 200 g haricots verts; 10 g huile d’olive; 1 gousse ail
- Rince le riz et lance sa cuisson selon le paquet.
- Équeute les haricots et cuis-les 7 à 8 minutes dans l’eau bouillante salée. Passe-les sous l’eau froide pour qu’ils restent verts.
- Sale et poivre la dinde. Si l’escalope est épaisse, aplatis-la avec le fond d’une casserole pour une cuisson régulière.
- Chauffe la moitié de l’huile à feu moyen-vif et cuis la dinde 3 à 4 minutes par face. Le centre doit être blanc et le jus clair.
- Retire la dinde. Fais revenir l’ail haché 30 secondes dans le reste d’huile, ajoute les haricots et mélange 2 minutes.
- Sers avec le riz et verse le jus de cuisson dessus.`

export const BANK = new Map<string, Recipe>(TEXT.split(/\n\s*\n/).map((block) => {
  const [head, ing, ...steps] = block.split("\n"), [name, cat, min] = head.replace("# ", "").split(" | ")
  return ["idee-" + slug(name), { name, cat, minutes: +min, servings: 1, fav: false, ingredients: ing.split(";").map(parseLine).filter((i): i is Ingredient => !!i), steps: steps.map((x) => x.replace(/^- /, "")) }]
}))
