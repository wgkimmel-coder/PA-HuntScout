(function(root){
 const photos={
  'sulfur-tuft':{
   file:'mushroom-sulfur-tuft.webp',credit:"Jörg Hempel",license:"CC BY-SA 2.0 Germany",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/de/",
   source:'https://commons.wikimedia.org/wiki/File:Hypholoma_fasciculare_LC0091.jpg',
  },
  'common-ink-cap':{
   file:'mushroom-common-ink-cap.webp',credit:"James Lindsey",license:"CC BY-SA 2.5",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/2.5/",
   source:'https://commons.wikimedia.org/wiki/File:Coprinopsis_atramentaria_3_-_Lindsey.jpg',
  },
  'false-morel':{
   file:'mushroom-false-morel.webp',credit:"Lebrac, cropped by Ak ccm",license:"CC BY-SA 3.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/",
   source:'https://commons.wikimedia.org/wiki/File:2007-04-02_Gyromitra_esculenta_cropped.jpg',
  },
  'half-free-morel':{
   file:'mushroom-half-free-morel.webp',credit:"Jason Hollinger",license:"CC BY-SA 3.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/",
   source:'https://commons.wikimedia.org/wiki/File:Morchella_punctipes_205457.jpg',
  },
  'black-trumpet':{
   file:'mushroom-black-trumpet.webp',credit:"Jsunseri85",license:"CC BY-SA 4.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",
   source:'https://commons.wikimedia.org/wiki/File:Craterellus_fallax_.jpg',
  },
  'cinnabar-chanterelle':{
   file:'mushroom-cinnabar-chanterelle.webp',credit:"Eric Smith",license:"CC BY-SA 3.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/",
   source:'https://commons.wikimedia.org/wiki/File:Cantharellus_cinnabarinus_93293.jpg',
  },
  'hoof-fungus':{
   file:'mushroom-hoof-fungus.webp',credit:"Dr. Hans-Günter Wagner",license:"CC BY-SA 2.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/",
   source:'https://commons.wikimedia.org/wiki/File:Fomes_fomentarius_(46906865784).jpg',
  },
  'turkey-tail':{
   file:'mushroom-turkey-tail.webp',credit:"Ecornerdropshop",license:"Public domain",
   licenseUrl:"https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain",
   source:'https://commons.wikimedia.org/wiki/File:Stumpfungus.jpg',
  },
  'artists-conk':{
   file:'mushroom-artists-conk.webp',credit:"George Chernilevsky",license:"Public domain",
   licenseUrl:"https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain",
   source:'https://commons.wikimedia.org/wiki/File:Ganoderma_applanatum_2010_G1.jpg',
  },
  'cauliflower-mushroom':{
   file:'mushroom-cauliflower-mushroom.webp',credit:"00Amanita00",license:"CC BY-SA 3.0",
   licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/",
   source:'https://commons.wikimedia.org/wiki/File:Sparassis.spathulata.001..jpg',
  },
  'white-pored-chicken':{
   file:'mushroom-white-pored-chicken.webp',credit:"Walt Sturgeon",license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:Laetiporus_cincinnatus_(Morgan)_Burdsall,_Banik,_%26_Volk_342547.jpg',
  },
  'bears-head-tooth':{
   file:'mushroom-bears-head-tooth.webp',credit:"John Carl Jacobs",license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:Hericium_americanum_59312.jpg',
  },
  'coral-tooth':{
   file:'mushroom-coral-tooth.webp',credit:"Patrick Harvey",license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:2009-09-25_Hericium_coralloides_(Scop.)_Pers_58068_crop.jpg',
  },
  'summer-oyster':{
   file:'mushroom-summer-oyster.webp',credit:"Richard Kneal",license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:2012-08-07_Pleurotus_pulmonarius_(Jacq.)_P._Kumm_246231.jpg',
  },
  'honey-mushroom':{
   file:'mushroom-honey-mushroom.webp',credit:"Stu’s Images",license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:Armillaria_mellea,_Honey_Fungus,_UK_1.jpg',
  },
  'giant-puffball':{
   file:'mushroom-giant-puffball.webp',credit:'Sulfur (English Wikipedia original uploader)',license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:Giant_Puffball.jpg',
  },
  'shaggy-mane':{
   file:'mushroom-shaggy-mane.webp',credit:'A. Uciechowska',license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:Coprinus_comatus.jpg',
  },
  'common-earthball':{
   file:'mushroom-common-earthball.webp',credit:'Herbert Baker',license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:2009-09-03_Scleroderma_citrinum_Pers_55647.jpg',
  },
  'green-spored-parasol':{
   file:'mushroom-green-spored-parasol.webp',credit:'Brian Adamo',license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:2011-09-14_Chlorophyllum_molybdites_(G._Mey.-_Fr.)_Massee_169973.jpg',
  },
  'green-spored-parasol-detail':{
   file:'mushroom-green-spored-parasol-detail.webp',credit:'Brian Adamo',license:'CC BY-SA 3.0',
   licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
   source:'https://commons.wikimedia.org/wiki/File:2011-09-14_Chlorophyllum_molybdites_(G._Mey.-_Fr.)_Massee_169974.jpg',
  },
  "rams-head": {
    "file": "mushroom-rams-head.webp",
    "credit": "Katja Schulz",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Grifola_frondosa_(23230514905).jpg"
  },
  "rams-head-cluster": {
    "file": "mushroom-rams-head-cluster.webp",
    "credit": "George Chernilevsky",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain",
    "source": "https://commons.wikimedia.org/wiki/File:Grifola_frondosa_2014_G1.jpg"
  },
  "black-staining-polypore": {
    "file": "mushroom-black-staining-polypore.webp",
    "credit": "Katja Schulz",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Black-staining_Polypore_-_Flickr_-_treegrow.jpg"
  },
  "berkeleys-polypore": {
    "file": "mushroom-berkeleys-polypore.webp",
    "credit": "Jason Hollinger",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Berkeley%27s_Polypore.jpg"
  },
  "berkeleys-polypore-detail": {
    "file": "mushroom-berkeleys-polypore-detail.webp",
    "credit": "Jason Hollinger",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Berkeley%27s_Polypore_detail.jpg"
  },
  "destroying-angel": {
    "file": "mushroom-destroying-angel.webp",
    "credit": "Dan Molter",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Amanita_bisporigera_17932.jpg"
  },
  "chicken-of-the-woods": {
    "file": "mushroom-chicken-of-the-woods.webp",
    "credit": "Ian Goddard",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:L._sulphureus_01.jpg"
  },
  "lions-mane": {
    "file": "mushroom-lions-mane.webp",
    "credit": "Jim Champion",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Hericium_erinaceum_on_an_old_tree_in_Shave_Wood,_New_Forest_-_geograph.org.uk_-_254892.jpg"
  },
  "yellow-morel": {
    "file": "mushroom-yellow-morel.webp",
    "credit": "Luke Smithson",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Morchella_americana_67918011.jpg"
  },
  "smooth-chanterelle": {
    "file": "mushroom-smooth-chanterelle.webp",
    "credit": "Dan Molter",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Cantharellus_lateritius_51632.jpg"
  },
  "oyster": {
    "file": "mushroom-oyster.webp",
    "credit": "Charl de Mille-Isles",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:2011-10-19_Pleurotus_ostreatus.jpg"
  },
  "funeral-bell": {
    "file": "mushroom-funeral-bell.webp",
    "credit": "Jason Hollinger",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Deadly_Galerina_(4501855396).jpg"
  },
  "jack-o-lantern": {
    "file": "mushroom-jack-o-lantern.webp",
    "credit": "Jason Hollinger",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:2007-08-05_Omphalotus_illudens_(Schwein.)_Bresinsky_%26_Besl_1017356893.jpg"
  }
};
 const expert='https://www.mushroomexpert.com/';
 const profiles=[
  {
   name:'Ram’s Head',aliases:'Hen of the Woods, Maitake',taxon:'Grifola frondosa',
   reference:'grifola_frondosa',seasons:['Summer','Fall'],
   traits:'A broad rosette of many thin, gray-brown fan-shaped caps attached to a branching pale base. The underside has small pale pores. Look at the underside and branching base as well as the cluster shape.',
   habitat:'Around the bases and roots of mature hardwoods, especially oaks, and occasionally around stumps. Look in late summer and fall across the eastern hardwood region, which includes Pennsylvania’s Coal Region.',
   classification:'Documented edible species. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'Black-staining polypore often develops black discoloration. Berkeley’s polypore typically has fewer, bigger, much thicker fans. Species can vary in color, size and growth form.',
   photos:[['rams-head','Fan-shaped caps emerging beside hardwood roots'],['rams-head-cluster','A complete clustered rosette with many thin caps']],
  },
  {
   name:'Black-staining Polypore',aliases:'Black-staining giant polypore',taxon:'Meripilus sumstinei',
   reference:'meripilus_sumstinei',seasons:['Summer','Fall'],
   traits:'A layered cluster of overlapping tan to brown fans or lobes with whitish pores beneath. Worn or bruised surfaces can darken markedly. Fresh specimens can show little dark staining.',
   habitat:'Roots and bases of living or dead hardwoods, including oaks. May appear terrestrial above buried roots. Reported in summer and fall in eastern North America.',
   classification:'Lookalike profile. The guide gives no consumption recommendation.',
   comparisons:'Ram’s Head often has thinner fans and a conspicuously branching pale base. Berkeley’s polypore typically has thick fans and prominent pale pores. Darkening alone cannot confirm the species.',
   photos:[['black-staining-polypore','Overlapping fan-shaped lobes of a documented black-staining polypore']],
  },
  {
   name:'Berkeley’s Polypore',aliases:'Berkeley’s signpost',taxon:'Bondarzewia berkeleyi',
   reference:'bondarzewia_berkeleyi',seasons:['Summer','Fall'],
   traits:'Large cream to buff brackets overlap around a short branching base. Broad, thick fans and a pale pore surface are more conspicuous than a conventional cap and stalk.',
   habitat:'Bases and roots of hardwoods, especially oaks, in eastern forests. Fruiting bodies are typically found in summer and fall.',
   classification:'Lookalike profile. The guide gives no consumption recommendation.',
   comparisons:'Ram’s Head usually has numerous thinner, smaller caps. Black-staining polypore may show dark bruising. Compare an entire specimen with validated references.',
   photos:[['berkeleys-polypore','Large thick brackets of Berkeley’s polypore in the southern Appalachians'],['berkeleys-polypore-detail','Close view of the pale pores under a bracket']],
  },
  {
   name:'Eastern Destroying Angel',aliases:'Destroying angel',taxon:'Amanita bisporigera',
   reference:'amanita_bisporigera',seasons:['Summer','Fall'],
   traits:'A white cap above white free gills. A pale stem may carry a ring and rises from a cup-like sac at the bulbous base. The base can be hidden in soil or damaged.',
   habitat:'Grows from soil in association with woodland trees, including oaks. Eastern North American populations fruit in summer and fall.',
   classification:'Deadly poisonous. Suspected ingestion needs immediate Poison Control advice, including when symptoms have yet to appear.',
   comparisons:'White button-like specimens can resemble puffballs or other white mushrooms. White amanitas can also resemble some field mushrooms. Do not taste an unidentified specimen or use a missing ring or buried base to rule out danger.',
   photos:[['destroying-angel','Documented eastern destroying angel fruit bodies']],
  },
  {
   name:'Chicken of the Woods',aliases:'Sulphur shelf, sulfur shelf',taxon:'Laetiporus sulphureus',
   reference:'laetiporus_sulphureus',seasons:['Summer','Fall'],
   traits:'Bright orange to yellow overlapping shelves on wood. The lower surface typically has yellow pores. Look for shelf growth without a slender central stem.',
   habitat:'Trunks, stumps and woody debris of hardwoods including oaks. Fruiting timing varies, commonly summer into fall in the region.',
   classification:'Documented edible species with reported adverse reactions. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'Other Laetiporus species can have different hosts and underside colors. Orange jack-o’-lantern mushrooms have true gills rather than pores and are poisonous. Color alone is unreliable.',
   photos:[['chicken-of-the-woods','Orange-yellow chicken-of-the-woods shelves on a stump']],
  },
  {
   name:'Lion’s Mane',aliases:'Bearded tooth, hedgehog mushroom',taxon:'Hericium erinaceus',
   reference:'hericium_erinaceus',seasons:['Summer','Fall'],
   traits:'A compact pale mass covered with long downward-hanging teeth. It lacks gills and typically lacks the strongly divided branching structure of coral tooth fungi.',
   habitat:'Hardwood trunks, wounds, logs or standing dead wood, especially beech and oak. Most apparent in late summer or fall where suitable wood is present.',
   classification:'Documented edible species. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'Other Hericium species produce branched structures with teeth clustered along branches or at their tips. Look at a full fruiting body as well as tooth shape.',
   photos:[['lions-mane','Pale mass with dangling teeth attached to a tree']],
  },
  {
   name:'Yellow Morel',aliases:'White morel, common morel, Morchella esculentoides',taxon:'Morchella americana',
   reference:'morchella_esculentoides',seasons:['Spring'],
   traits:'A tan to yellow-brown cap with deep pits and ridges and a pale stem. The cap is attached near its lower edge. A lengthwise section typically shows a continuous hollow interior.',
   habitat:'On soil in eastern hardwood forests and sometimes old orchards. Reported with trees including ash, elm and tulip poplar. Fruits in spring.',
   classification:'Documented edible species with reported adverse reactions. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'False morels including Gyromitra can be poisonous or deadly and may have folded rather than regularly pitted caps. Look-alike Verpa species have a cap attached primarily at its apex. One interior or cap trait alone is insufficient.',
   photos:[['yellow-morel','Pitted yellow morel cap with a pale lower stem']],
  },
  {
   name:'Smooth Chanterelle',aliases:'Smooth golden chanterelle',taxon:'Cantharellus lateritius',
   reference:'cantharellus_lateritius',seasons:['Summer','Fall'],
   traits:'An orange-yellow cap that can become wavy and shallowly funnel-shaped. Underneath, the surface is smooth to wrinkled with low ridges rather than thin, sharp-edged true gills.',
   habitat:'Grows from soil in hardwood woods, often in association with oaks. Summer and early fall are typical in suitable conditions.',
   classification:'Documented edible species. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'Poisonous jack-o’-lanterns have distinct blade-like gills and often grow in clusters on wood or buried roots. A wood-based mushroom can appear to grow on soil, so verify multiple traits.',
   photos:[['smooth-chanterelle','A documented smooth chanterelle from an Ohio hardwood forest']],
  },
  {
   name:'Oyster Mushroom',aliases:'Pearl oyster, tree oyster',taxon:'Pleurotus ostreatus',
   reference:'pleurotus_ostreatus',seasons:['Fall','Winter'],
   traits:'Fan-shaped, pale to gray-brown caps commonly overlap on wood. Pale gills run down the short lateral stem or attachment. The stem may be small or absent.',
   habitat:'Dead or dying hardwoods, including logs and standing stems. Fruiting is associated with cool conditions, particularly fall and mild winter spells.',
   classification:'Documented edible species. Confirm any specimen with a qualified local mushroom expert before consumption.',
   comparisons:'Other oyster species can be very similar. Avoid confusing pale wood fungi with angel wings, a species associated with severe poisonings. Substrate and gill or attachment traits can help narrow the possibilities.',
   photos:[['oyster','Layered oyster mushrooms projecting from wood']],
  },
  {
   name:'Funeral Bell',aliases:'Deadly Galerina, Galerina autumnalis',taxon:'Galerina marginata',
   reference:'galerina_marginata',seasons:['Summer','Fall'],
   traits:'Small tan to rusty-brown caps with brownish gills and a slender fibrous stem. A faint ring or ring zone may disappear as it ages.',
   habitat:'Decaying hardwood or conifer wood, sometimes buried. Clusters and single fruit bodies can occur. Fruiting is commonly seen from summer into fall.',
   classification:'Deadly poisonous. Call Poison Control immediately after suspected ingestion.',
   comparisons:'Small brown wood-growing mushrooms include many similar species, some of which can intermingle on a log. Do not use the presence or absence of a stem ring to rule out danger.',
   photos:[['funeral-bell','Documented small brown Galerina fruit bodies in Maryland']],
  },
  {
   name:'Eastern Jack-o’-Lantern',aliases:'Jack-o’-lantern mushroom',taxon:'Omphalotus illudens',
   reference:'omphalotus_illudens',seasons:['Summer','Fall'],
   traits:'Bright orange caps and stems in dense clusters. Closely spaced thin true gills descend the stem. The cap can flatten or develop a central depression.',
   habitat:'From dead hardwood stumps, trunks and buried roots. Commonly fruits in summer or fall in eastern hardwood regions.',
   classification:'Poisonous. Can cause serious gastrointestinal illness. Call Poison Control after suspected ingestion.',
   comparisons:'Golden chanterelles usually have low ridges or a nearly smooth underside. Chicken of the Woods has pores. Orange color alone is unreliable.',
   photos:[['jack-o-lantern','A documented cluster of orange eastern jack-o’-lantern mushrooms']],
  },
  {
   name:'Green-spored Parasol',aliases:'False parasol, green-gilled parasol',taxon:'Chlorophyllum molybdites',
   reference:'chlorophyllum_molybdites',seasons:['Summer','Fall'],
   traits:'A pale cap with brown central scales opens into a broad parasol. The pale stem has a substantial ring. Crowded gills are white when young and can become gray-green at maturity. Mature spore deposits are dull green.',
   habitat:'Fruits from soil in lawns, meadows and grassy openings, sometimes in rings. It is a decomposer with no required tree association. Reported widely in North America in summer and fall.',
   classification:'Poisonous. May cause severe vomiting and diarrhea. Call Poison Control promptly after suspected ingestion.',
   comparisons:'Shaggy parasols and other pale lawn mushrooms can look similar. Young gills may still be white, so a lack of green does not rule it out. A photograph cannot establish spore color or safety.',
   photos:[['green-spored-parasol-detail','Pale caps with brown scales at several stages in grass'],['green-spored-parasol','A ring of fruiting bodies in a grassy opening']],
  },
  {
   name:'Common Earthball',aliases:'Pigskin poison puffball, common earthball',taxon:'Scleroderma citrinum',
   reference:'scleroderma_citrinum',seasons:['Summer','Fall'],
   traits:'A firm round or flattened fruiting body without a conventional cap, stem or gills. A thick yellow-brown rind bears coarse dark scales. The interior often becomes dark purple-black before breaking into spores.',
   habitat:'On mossy soil in mixed and hardwood woods, often with oaks and sometimes among eastern hemlock. It associates with tree roots and typically fruits in summer or fall.',
   classification:'Poisonous. Do not eat. Call Poison Control after suspected ingestion.',
   comparisons:'True puffballs can resemble an earthball. Young earthballs may have pale interiors, and an immature gilled mushroom can also look round. Interior color alone cannot establish identity or safety.',
   photos:[['common-earthball','Scaly earthballs and cut specimens showing a dark interior and thick rind']],
  },
  {
   name:'Giant Puffball',aliases:'Giant white puffball',taxon:'Calvatia gigantea',
   reference:'calvatia_gigantea',seasons:['Summer','Fall'],
   traits:'A rounded, often large fruiting body with no conventional stem, cap or gills. Its skin starts white, then becomes yellowish to olive-brown. The pale young interior develops into a brown spore mass at maturity.',
   habitat:'Decomposes organic matter on soil. Found in grass, at meadow edges, beneath brush and in woods, mainly in late summer and early fall. No required host tree.',
   classification:'An edible species in mycological references. Have a qualified local expert examine the whole specimen before considering consumption.',
   comparisons:'Poisonous earthballs have a thicker, often scaly rind and may darken inside. An immature Amanita can appear round but has developing cap and gill structures. Size or a pale inside alone does not establish identity.',
   photos:[['giant-puffball','Rounded pale puffball on leaf litter beside a handheld GPS for scale']],
  },
  {
   name:'Shaggy Mane',aliases:'Lawyer’s wig, shaggy ink cap',taxon:'Coprinus comatus',
   reference:'coprinus_comatus',seasons:['Summer','Fall'],
   traits:'In young specimens a tall white cap is covered by coarse shaggy scales. Crowded gills start pale, turn pink and black, then liquefy into a dark ink. The slender white stem is hollow.',
   habitat:'Decomposes organic matter in lawns, wood chips and disturbed or compacted soil in summer and fall. Often in clusters or lines. No required host tree.',
   classification:'An edible species in mycological references. Similar ink caps differ in toxicity. Seek qualified expert confirmation before considering consumption.',
   comparisons:'The common ink cap also dissolves into ink but usually has a smoother gray or gray-brown cap. It can cause illness with alcohol. Mature inky specimens lose useful identification traits.',
   photos:[['shaggy-mane','Shaggy caps at different stages with darkening edges and pale stems']],
  },
  {
   name:"White-pored Chicken of the Woods",aliases:"White chicken of the woods, white-pored sulfur shelf",taxon:"Laetiporus cincinnatus",
   reference:"laetiporus_cincinnatus",seasons:["Spring", "Summer", "Fall"],
   traits:"Orange to peach fans in a rosette, with white pores underneath. Caps attach at the base with no conventional central stem. Old pale shelves can lose most of their color.",
   habitat:"The rosette often grows at the base of an oak or from roots under the soil. It occurs on living or dead oaks in late spring through fall.",
   classification:"Reported edible, with gastrointestinal reactions possible. Confirm identity and suitability with a qualified local expert.",
   comparisons:"Laetiporus sulphureus typically has yellow pores. Berkeley’s polypore has thicker cream-to-buff fans. Color on the upper surface alone is insufficient.",
   photos:[['white-pored-chicken',"Orange-and-cream rosette with multiple fans"]],
  },
  {
   name:"Bear’s Head Tooth",aliases:"Bear’s head, American bear’s-head tooth",taxon:"Hericium americanum",
   reference:"hericium_americanum",seasons:["Summer", "Fall"],
   traits:"Pale, compact, branching clusters support long pendent teeth, often up to several centimeters. The spines hang from distinct branches, with no gills, cap or conventional stalk.",
   habitat:"Grows on hardwood logs and stumps and wounds of living hardwoods. Occasionally reported on conifer wood. Summer and fall in eastern North America.",
   classification:"Documented edible species. Consult a qualified local expert before considering consumption.",
   comparisons:"Lion’s Mane typically has a single more compact mass with no branched skeleton. Coral Tooth usually has shorter spines spread along more open branches. A photograph can miss the branching base.",
   photos:[['bears-head-tooth',"Pale tooth-bearing clusters on wood with long hanging spines"]],
  },
  {
   name:"Coral Tooth",aliases:"Comb tooth, coral hedgehog",taxon:"Hericium coralloides",
   reference:"hericium_coralloides",seasons:["Summer", "Fall"],
   traits:"An open white coral-like mass of repeatedly branching arms. Short teeth line the branches. No conventional cap, stem or gills. Older specimens discolor pale yellowish.",
   habitat:"On fallen hardwood branches, logs or stumps, chiefly in late summer and fall in the eastern hardwood region.",
   classification:"Documented edible species. Have the specimen evaluated by a qualified local expert before considering consumption.",
   comparisons:"Bear’s Head Tooth tends to carry longer teeth in tighter clusters. Some inedible or poisonous coral-shaped fungi have smooth branches with no teeth. Branching alone is not diagnostic.",
   photos:[['coral-tooth',"Open pale branches showing the tooth-bearing surface"]],
  },
  {
   name:"Summer Oyster",aliases:"Lung oyster, phoenix oyster",taxon:"Pleurotus pulmonarius",
   reference:"pleurotus_pulmonarius",seasons:["Spring", "Summer", "Fall"],
   traits:"Pale cream to buff fan-shaped caps project from a lateral or off-center short base. Crowded white gills run down the attachment and may yellow with age. Often grows in clusters.",
   habitat:"Mainly on dead or living hardwood wood, where it causes white rot. Fruiting can begin in late spring and continue through early fall.",
   classification:"Documented edible species. Similar wood-growing species have different risks. Ask a qualified local expert to examine the whole specimen.",
   comparisons:"Oyster species overlap in color and shape. A toxic Jack-o’-Lantern also has descending gills and clustered growth. Substrate and pale color alone cannot rule out lookalikes.",
   photos:[['summer-oyster',"Pale oyster caps attached to wood"]],
  },
  {
   name:"Honey Mushroom",aliases:"Honey fungus, ringed honey mushroom",taxon:"Armillaria mellea",
   reference:"armillaria_mellea",seasons:["Summer", "Fall"],
   traits:"Honey-brown caps with fine scales, especially near the centers, over pale attached or slightly descending gills. Clustered stems usually have persistent rings.",
   habitat:"Fruits around hardwood roots, trunks, stumps or buried wood, sometimes on conifers. Often in dense groups in late summer and fall. Associated with root disease and white rot.",
   classification:"Edibility reports vary and the species can cause gastrointestinal illness. Do not use this profile to decide whether a cluster can be eaten.",
   comparisons:"Deadly Funeral Bell and poisonous Sulfur Tuft also grow on wood. A ring or clustered growth cannot establish identity. Separate mixed species at the same substrate for expert review.",
   photos:[['honey-mushroom',"Tightly clustered honey-colored caps on wood"]],
  },
  {
   name:"Sulfur Tuft",aliases:"Sulphur tuft, clustered woodlover",taxon:"Hypholoma fasciculare",
   reference:"hypholoma_fasciculare",seasons:["Fall", "Winter", "Spring"],
   traits:"Small yellow to sulfur-green mushrooms in tight clusters, with darker centers, slender yellowish stems and yellow-green gills that mature toward dark purplish brown.",
   habitat:"On decomposing wood, often on conifer logs or stumps. Usually in cooler months and sometimes in spring. Buried wood can make the cluster appear terrestrial.",
   classification:"Poisonous. Seek Poison Control guidance after any suspected ingestion.",
   comparisons:"Honey mushrooms and edible-looking brick caps can grow on the same kinds of wood. Some wood-growing brown mushrooms are deadly. Cluster shape and cap color alone are unreliable.",
   photos:[['sulfur-tuft',"Dense cluster of small yellow mushrooms on wood"]],
  },
  {
   name:"Common Ink Cap",aliases:"Alcohol inky cap, tippler’s bane",taxon:"Coprinopsis atramentaria",
   reference:"coprinopsis_atramentaria",seasons:["Spring", "Summer", "Fall"],
   traits:"Oval to bell-shaped gray or gray-brown caps, generally smoother than Shaggy Mane, with fine radial lines and pale stems. Gills darken and dissolve into black ink as the caps age.",
   habitat:"Groups on decaying or buried wood and old roots, in disturbed ground and near stumps from spring through fall.",
   classification:"Contains coprine and can cause illness when consumed with alcohol. Treat these mushrooms as unsuitable for consumption based on this guide.",
   comparisons:"Shaggy Mane usually has a taller shaggy white cap when young. Inky older fruiting bodies lose important field traits.",
   photos:[['common-ink-cap',"Several gray ink caps with pale stems and darkening gills"]],
  },
  {
   name:"False Morel",aliases:"Brain mushroom, turban fungus",taxon:"Gyromitra esculenta",
   reference:"gyromitra_esculenta",seasons:["Spring"],
   traits:"A reddish-brown, irregularly folded, brain-like cap over a pale irregular stalk. The folds are not the regular ridges and pits of true morels. Similar false morels can overlap in color and shape.",
   habitat:"Spring fruiting on forest soil, often in sandy or disturbed sites near conifers. The reference shows one named species in a difficult group. Regional false-morel species can differ.",
   classification:"Potentially deadly. Seek Poison Control guidance after suspected ingestion. Do not use preparation or cooking as a safety test.",
   comparisons:"True morels have distinct pits bounded by ridges. Other false morels and Verpa species can be confused with morels. Have a qualified local expert examine the whole specimen.",
   photos:[['false-morel',"Deep red-brown brain-like folds of a false-morel specimen"]],
  },
  {
   name:"Half-free Morel",aliases:"Half-free black morel",taxon:"Morchella punctipes",
   reference:"morchella_punctipes",seasons:["Spring"],
   traits:"A relatively small pointed cap with pits and darkened ridges. The lower cap margin hangs free around the stalk. The pale stalk is often long relative to the cap and can have fine granular scales.",
   habitat:"Spring on soil in hardwood forests of eastern North America and sometimes in disturbed landscaping. The species’ ecological relationship with trees is unresolved.",
   classification:"Documented edible species with dangerous lookalikes. A qualified local expert should examine the whole specimen before consumption.",
   comparisons:"Verpa can also have a hanging cap edge, but attaches at the very top and may have folds rather than true pits. Toxic false morels can resemble morels. Attachment alone is insufficient.",
   photos:[['half-free-morel',"Pitted half-free morel cap above a pale stalk"]],
  },
  {
   name:"Black Trumpet",aliases:"Eastern black trumpet, horn of plenty",taxon:"Craterellus fallax",
   reference:"craterellus_fallax",seasons:["Spring", "Summer", "Fall"],
   traits:"Thin dark funnel or trumpet with a hollow center extending into its stem-like base. The outer spore surface is smooth or wrinkled instead of bearing true blade-like gills.",
   habitat:"Usually associated with oaks or other hardwoods, often on mossy forest soil. Reported from spring through fall in eastern North America.",
   classification:"Documented edible species. Dark funnel shapes are easy to misread. Consult a qualified local expert before considering consumption.",
   comparisons:"Other black trumpets and gray chanterelles can look similar. Some have more evident ridges. Check the full underside and the hollow, without using color alone.",
   photos:[['black-trumpet',"Dark hollow trumpets in forest litter"]],
  },
  {
   name:"Cinnabar Chanterelle",aliases:"Red chanterelle, cinnabar-red chanterelle",taxon:"Cantharellus cinnabarinus",
   reference:"cantharellus_cinnabarinus",seasons:["Summer", "Fall"],
   traits:"Small orange-red caps, sometimes depressed in the center, with thick blunt ridges running down a similarly colored stalk. Ridges may fork or connect across the underside.",
   habitat:"Associated with hardwoods including oaks and American beech. Fruits on forest soil in eastern hardwood settings during the warm growing season.",
   classification:"Documented edible species with toxic orange lookalikes. Seek qualified local expert confirmation.",
   comparisons:"Jack-o’-Lanterns usually form larger clusters on wood or buried roots and have sharp true gills rather than thick ridges. Color and an apparently terrestrial position can mislead.",
   photos:[['cinnabar-chanterelle',"Small orange-red caps with a similarly colored stem"]],
  },
  {
   name:"Hoof Fungus",aliases:"Tinder conk, hoof polypore",taxon:"Fomes fomentarius",
   reference:"fomes_fomentarius",seasons:["Spring", "Summer", "Fall", "Winter"],
   traits:"Hard perennial bracket shaped like a hoof, with concentric gray bands. Pores cover the flat underside. It attaches directly to the wood without a conventional stalk.",
   habitat:"On dead or injured hardwoods, including birches and beech. Perennial fruiting bodies can persist through winter. This reference represents the hoof-conk group. Similar species can be difficult to separate.",
   classification:"Woody bracket with no food use in this guide. Its historical use in tinder does not establish identity or safety.",
   comparisons:"Artist’s Conk typically has a broader shelf shape and fresh pale pores that mark brown. Other perennial brackets can also be hoof-shaped.",
   photos:[['hoof-fungus',"A gray banded hoof-shaped bracket on wood"]],
  },
  {
   name:"Turkey Tail",aliases:"Many-zoned polypore, turkey tail polypore",taxon:"Trametes versicolor",
   reference:"trametes_versicolor",seasons:["Spring", "Summer", "Fall", "Winter"],
   traits:"Thin overlapping fan-shaped brackets with alternating color zones. The undersides are pale and have very small pores. No gills or conventional stalk.",
   habitat:"Common on dead hardwood logs and stumps, occasionally on conifer wood. Thin fruiting bodies can be found through much of the year.",
   classification:"Leathery identification reference. No food or therapeutic use is recommended.",
   comparisons:"False Turkey Tail can have a very similar banded surface but a smooth underside. Some pale brackets have larger pores. Check both sides.",
   photos:[['turkey-tail',"Thin multicolored fans in overlapping tiers"]],
  },
  {
   name:"Artist’s Conk",aliases:"Artist’s bracket, drawing fungus",taxon:"Ganoderma applanatum",
   reference:"ganoderma_applanatum",seasons:["Spring", "Summer", "Fall", "Winter"],
   traits:"Broad woody brown shelf with a pale pore surface. Fresh pores darken when scratched. It attaches directly to the wood and can retain old tube layers for years.",
   habitat:"On decaying hardwood logs, stumps and injured hardwood trunks. Perennial brackets may be visible year-round.",
   classification:"Woody identification reference. No food or medicinal use is recommended.",
   comparisons:"Other Ganoderma and perennial polypores also make brown brackets. Weathered caps lose clues. Pale pores that bruise are a feature to check, not proof of species.",
   photos:[['artists-conk',"Broad brown bracket attached directly to wood"]],
  },
  {
   name:"Eastern Cauliflower Mushroom",aliases:"Eastern cauliflower fungus, broadleaf cauliflower",taxon:"Sparassis spathulata",
   reference:"sparassis_spathulata",seasons:["Summer", "Fall"],
   traits:"Large pale rosette of flattened, upright ribbon-like lobes, joined at a central base. It does not have a single cap and stalk, pores or hanging teeth.",
   habitat:"At the bases and roots of trees, especially oaks and sometimes pines. Usually fruits in late summer or fall. Clusters can reappear at the same tree.",
   classification:"Documented edible species. Confirm the entire specimen with a qualified local expert before considering consumption.",
   comparisons:"Ram’s Head has fan-shaped caps with pores. Hericium species bear teeth, and some toxic coral fungi have narrow upright branches rather than flattened ribbons.",
   photos:[['cauliflower-mushroom',"Flattened pale lobes forming a cauliflower-like rosette"]],
  },
 ];

 const normalize=text=>text.normalize('NFKD').toLowerCase().replace(/[’']/g,'');

 function initialize(link){
  const get=id=>document.getElementById(id);
  const search=get('mushroomSearch'),season=get('mushroomSeason'),picker=get('mushroomSpecies');
  const body=get('mushroomBody'),status=get('mushroomStatus');
  function render(profile){
   body.replaceChildren();
   if(!profile)return;
   for(const [slug,alt] of profile.photos){
    const photo=photos[slug];
    const figure=document.createElement('figure'),img=document.createElement('img');
    const caption=document.createElement('figcaption');
    img.src='field-guide-photos/'+photo.file;
    img.alt=alt;
    caption.append(link(photo.credit+' · photograph',photo.source),' · ',link(photo.license,photo.licenseUrl),' · Resized and encoded as WebP');
    figure.append(img,caption);
    body.append(figure);
   }
   for(const [heading,value] of [['Other names',profile.aliases],['Scientific name',profile.taxon],
     ['Identification',profile.traits],['Habitat and season',profile.habitat],
     ['Safety',profile.classification],['Lookalikes',profile.comparisons]]){
    const title=document.createElement('h3'),paragraph=document.createElement('p');
    title.textContent=heading;
    paragraph.textContent=value;
    body.append(title,paragraph);
   }
   body.append(link('Species description · MushroomExpert',expert+profile.reference+'.html'));
  }
  function filter(){
   const current=picker.value,term=normalize(search.value.trim());
   const matches=profiles.filter(profile=>(!season.value||profile.seasons.includes(season.value))&&
     normalize([profile.name,profile.aliases,profile.taxon].join(' ')).includes(term));
   picker.replaceChildren(...matches.map(profile=>new Option(profile.name,profile.taxon)));
   picker.disabled=!matches.length;
   if(matches.some(profile=>profile.taxon===current))picker.value=current;
   status.textContent=matches.length?matches.length+' guide '+(matches.length===1?'entry':'entries'):'No matching guide entries.';
   render(matches.find(profile=>profile.taxon===picker.value));
  }
  picker.onchange=()=>render(profiles.find(profile=>profile.taxon===picker.value));
  search.oninput=season.onchange=filter;
  return filter;
 }
 root.keystoneMushrooms={initialize};
})(globalThis);
