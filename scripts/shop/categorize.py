#!/usr/bin/env python3
"""
Re-map every product in data/shop/products.json to a primary category plus
optional secondary categories, and rebuild data/shop/categories.json.

Run from the repo root:   python3 scripts/shop/categorize.py [--report DIR]

Model
  product.category    primary leaf slug (breadcrumb, canonical trail, URL context)
  product.categories  optional list of secondary slugs; the product is also
                      listed on those category pages (and their ancestors) and
                      counted there.

Order of precedence
  1. data/shop/category-overrides.json  (manual per-product decisions)
  2. RULES below (first match wins) on product name / model
  3. otherwise keep the current primary category

The script is idempotent.
"""
import json, re, sys, os, collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "data", "shop")

# ---------------------------------------------------------------- taxonomy edits
# (slug, name, parent, image)  new categories
NEW_CATEGORIES = [
    ("minibars", "Minibars & Compact Fridges", "refrigeration"),
    ("kadai-wok-stations", "Kadai & Wok Stations", "cooking-equipments"),
    ("food-containers-carriers", "Food Containers & Carriers", "smallwares"),
    ("mixing-bowls-colanders", "Mixing Bowls & Colanders", "smallwares"),
    ("squeeze-bottles-dispensers", "Squeeze Bottles & Sauce Dispensers", "smallwares"),
    ("serving-trays", "Serving Trays", "tableware"),
    # drinking glasses split
    ("tumblers-highballs", "Tumblers & Highball Glasses", "drinking-glasses"),
    ("wine-stemware", "Wine Glasses & Stemware", "drinking-glasses"),
    ("cocktail-martini-glasses", "Cocktail & Martini Glasses", "drinking-glasses"),
    ("beer-pilsner-glasses", "Beer & Pilsner Glasses", "drinking-glasses"),
    ("shot-liqueur-glasses", "Shot & Liqueur Glasses", "drinking-glasses"),
    ("water-juice-glasses", "Water & Juice Glasses", "drinking-glasses"),
    ("dessert-specialty-glasses", "Dessert, Sundae & Specialty Glassware", "drinking-glasses"),
    # cookware split
    ("woks-kadai-pans", "Woks, Kadai & Frying Pans", "cookware"),
    ("stock-pots-casseroles", "Stock Pots & Casseroles", "cookware"),
    ("sauce-pans-milk-pans", "Sauce Pans & Milk Pans", "cookware"),
    ("steamers", "Steamers, Pasta Inserts & Double Boilers", "cookware"),
    ("lids-pot-accessories", "Lids & Cookware Accessories", "cookware"),
    # combined cookware / smallwares / tableware department
    ("cookware-smallwares-tableware", "Cookware, Smallwares & Tableware", None),
    # fryers lifted out of cooking-equipments
    ("fryers", "Fryers", "kitchen-equipments"),
    # fabricated products (in-house SS fabrication, quote-only)
    ("fabricated-products", "Fabricated Products", None),
    ("fabricated-cooking-ranges", "Cooking Ranges & Burners", "fabricated-products"),
    ("fabricated-tandoors-grills", "Tandoors, Grills & Barbecue", "fabricated-products"),
    ("fabricated-steam-bulk", "Steam & Bulk Cooking", "fabricated-products"),
    ("fabricated-holding", "Bain Maries & Food Holding", "fabricated-products"),
    ("fabricated-bar", "Bar Fabrication", "fabricated-products"),
    ("dining-canteen-furniture", "Dining & Canteen Furniture", "fabricated-products"),
]

# slug -> new parent (re-parenting keeps the slug and URL)
REPARENT = {
    "all-types-of-oven": "kitchen-equipments",
    "undercounter-freezer": "undercounter-refrigerators",
    "refrigerated-prep-tables": "prep-refrigerated-counters",
    "drawer-style-undercounter": "undercounter-refrigerators",
    "open-chillers": "display-merchandising-refrigeration",
    "weighing-measurement-machines": "kitchen-equipments",
    "smallwares": "cookware-smallwares-tableware",
    "tableware": "cookware-smallwares-tableware",
    "work-tables": "fabricated-products",
    "sink-units": "fabricated-products",
    "service-counters": "fabricated-products",
    "storage-racking": "fabricated-products",
    "transport-trolleys": "fabricated-products",
    "dish-landing-table": "fabricated-products",
    "exhaust-ventilation-system": "fabricated-products",
    "wall-shelves": "fabricated-products",
    "dustbin": "fabricated-products",
}
RENAME = {
    "all-types-of-oven": "Ovens",
    "undercounter-refrigerators": "Undercounter Refrigerators & Freezers",
    "reach-in-refrigerators-freezers": "Reach-in & Upright Refrigerators & Freezers",
    "plastic-paper-bagasse-containers": "Plastic, Paper & Bagasse Containers",
    "in-room-amenities": "In-room Amenities",
    "display-heating-equipment": "Holding & Display Equipment",
    "work-tables": "Work Tables & Prep Stations",
    "sink-units": "Sinks, Wash Stations & Gratings",
    "dish-landing-table": "Dishwash Area",
    "transport-trolleys": "Trolleys",
    "storage-racking": "Racks & Storage",
    "service-counters": "Service & Display Counters",
}
# emptied categories -> where their old URL should redirect (merged into)
MERGED = {
    "stainless-steel-chillers-freezers": "reach-in-refrigerators-freezers",
    "undercounter-chiller": "undercounter-refrigerators",
    "uncategorised": None,  # redirect to /shop
    "electric-gas-fryer": "fryers",
    "fabricated-equipments": "fabricated-products",
    "tandoor": "fabricated-tandoors-grills",
}

# Entire Food and Beverage department (and every product in it) is retired
# from the store. Category URLs redirect to /shop; product and empty-brand
# URLs are written to retired-products.json / retired-brands.json.
FOOD_CATEGORIES = [
    "food-and-beverage",
    "bakery-ingredients",
    "beverages-concentrate-syrups",
    "canned-products",
    "cooking-oils-fats-shortenings",
    "dairy-chilled-ingredients",
    "dry-goods-staples",
    "fresh-meat-poultry-seafood",
    "fresh-produce-vegetables",
    "frozen-ingredients-iqf-products",
    "pickles-chutneys",
    "sauces-condiments-marinades",
    "spices-herbs-seasonings",
]

# ---------------------------------------------------------------- helpers
def R(pat, primary, also=(), top=None, notpat=None, cur=None, need=None):
    return dict(re=re.compile(pat, re.I), primary=primary, also=tuple(also), need=re.compile(need, re.I) if need else None,
                top=set(top) if top else None, notpat=re.compile(notpat, re.I) if notpat else None,
                cur=set(cur) if cur else None)

EQ = {"kitchen-equipments", "refrigeration"}
EQK = {"kitchen-equipments"}
EQR = {"refrigeration", "kitchen-equipments"}
MB = {"refrigeration", "kitchen-equipments", "hotel-supplies"}

RULES = []
def add(*a, **k): RULES.append(R(*a, **k))

# NOTE: first matching rule wins, so specific rules come before general ones.
# `top` limits a rule to products whose *current* top-level department is in the set,
# `cur` limits it to specific current categories, `notpat` vetoes a match.

# ---- hotel minibars (misfiled under amenities / security / bar refrigeration)
add(r"mini ?bar|mini fridge|minifridge|absorption (refrigerator|fridge)", "minibars", ["in-room-amenities"], top=MB)
# ---- accessories / spare parts
add(r"extra jar|^(vitamix )?[\d.]+ ?l(tr)? jar\b|\bjar (with lid|assly)|polycarbon\w* jar|\bjar (small )?\W*\d?.*\bfor (cb|e ?8)", "extra-jars", ["commercial-blenders"], top=EQ)
add(r"discs? blade|pack of \d+ discs", "spare-parts", ["food-processor-vegetable-cutters"], top={"smallwares"})

# ---- refrigeration ---------------------------------------------------------
add(r"blast (chiller|freezer)|shock freezer", "blast-freezers", top=EQR)
add(r"cold ?room|walk-?in", "walk-in-refrigeration-cold-room", top=EQR)
add(r"wine (cooler|chiller|cellar)", "wine-chillers-coolers", ["bar-beverage-refrigeration"], top=EQR)
add(r"glass froster", "glass-frosters", ["bar-beverage-refrigeration"], top=EQR)
add(r"ice cream.*(display|dipping|scooping)|(display|scooping).*ice cream|gelato.*display", "ice-cream-display-freezers", ["display-merchandising-refrigeration"], top=EQR)
add(r"soft ?serve|gelato (maker|machine)|batch freezer|ice cream (machine|maker)|next generation ice machine|chef ice", "soft-serve-maker", top=EQR)
add(r"slush|frozen beverage|granita", "slush-juice-equipment", ["beverage-bar-coffee-equipment"], top=EQR)
add(r"\bice dispenser", "ice-dispensers", ["bar-equipments"], top=EQR)
add(r"water cooler", "water-coolers", top=EQR)
add(r"shaved ice|kakigori|ice shav", "ice-shavers-texturing-machines", top=EQR)
add(r"\bice (cube|flake|maker|machine)|flake ice|ice flaker", "ice-cube-machines", [], top=EQR, notpat=r"ice cream|crusher|tray|mould|mold|tong|scoop|bucket")
add(r"milk fridge|milk cooler", "bar-beverage-refrigeration", ["coffee-machines-grinders"], top=EQR)
add(r"drawer", "drawer-style-undercounter", top=EQR, cur=["undercounter-chiller","undercounter-refrigerators","undercounter-freezer"])
add(r"under ?-? ?counter.*freezer|under counter freezer|\bBTE\b", "undercounter-freezer", top=EQR, notpat=r"dishwasher|glass ?washer")
add(r"back ?bar|bottle cooler|beverage cooler.*under|under-counter beverage|glass door (undercounter|under counter)|undercounter refrigerator.*glass|2 glass door|3 glass door", "backbars", ["beverage-bar-coffee-equipment"], top=EQR, notpat=r"dishwasher")
add(r"under ?-? ?counter|\bvuc\b|\bUC ?\d{3,4}\b", "undercounter-refrigerators", top=EQR, notpat=r"dishwasher|glass ?washer|drawer")
add(r"multi ?deck", "open-chillers", top=EQR)
add(r"salad counter|prep counter|prep table|pizza prep|sandwich prep|saladette|refrigerated counter|worktop|work top|counter chiller|bench (chiller|freezer)", "prep-refrigerated-counters", top=EQR, notpat=r"counter ?top|table ?top|display")
add(r"meat (display|deli)|deli case", "meat-deli-cases", top=EQR)
add(r"ambient display|ambient.*cabinet", "food-display-warmers", ["cake-pastry-display-cabinets"], top=EQR)
add(r"hot (showcase|display)|display warmer|food warmer|pie warmer|chip dump|heated display", "food-display-warmers", [], top=EQR, notpat=r"cold|heating lamp")
add(r"(cake|pastry|bakery|dessert).*(display|showcase|cabinet|chiller)|cold showcase|flat glass cold|panoramic", "cake-pastry-display-cabinets", ["display-heating-equipment"], top=EQR)
add(r"counter ?top (display|showcase)|table ?top (display|banquet)|banquetting", "countertop-display-cabinet", ["visi-coolers"], top=EQR)
add(r"showcase|visi ?cooler|display (cooler|freezer|chiller|fridge)|bottle display|merchandis", "visi-coolers", ["display-merchandising-refrigeration"], top=EQR, notpat=r"hot")
add(r"chest (freezer|cooler)|deep ?freezer|hard ?top|island freezer|sliding lid|\bgt ?\d{3}|\bcvf ?\d{3}|\bcf ?\d{3}", "chest-freezers", top=EQR, notpat=r"under|display cabinet")
add(r"upright|reach[- ]?in|door (freezer|refrigerator|chiller)|(refrigerated|freezer) cabinet|thawing cabinet|fish file|\bhrw|\bhfw|\bhrfw|upright chiller", "reach-in-refrigerators-freezers", top=EQR, notpat=r"showcase|display|glass door visi|scrubber")

# ---- ovens -----------------------------------------------------------------
add(r"combi (oven|steamer)|icombi|cheftop", "combi-ovens", ["cooking-equipments"], top=EQ)
add(r"conveyor (pizza )?oven|impinger", "conveyor-ovens", top=EQ)
add(r"high[- ]speed oven|rapid cook|speed oven|turbochef|merrychef", "high-speed-ovens", top=EQ)
add(r"rotary (rack )?oven|rack oven", "rotary-ovens", ["bakery-dough-equipment"], top=EQ, notpat=r"kettle|mixer")
add(r"pizza (stone )?oven|stone pizza|pizza deck|\bpo ?\d{3}|\bpm ?\d{3}", "pizza-ovens", ["bakery-dough-equipment"], top=EQ, notpat=r"peel|tray")
add(r"deck oven|\d deck (electric|gas)|deckov|\bmk s?d\d+", "deck-ovens", ["bakery-dough-equipment"], top=EQ)
add(r"microwave", "microwaves", ["cooking-equipments"], top=EQ)
add(r"convection|bakerlux|linemiss|linemicro|domenica|xefr|\bxb-?\d+|\bxft|\bxf\d", "convection-ovens", ["bakery-dough-equipment"], top=EQ, notpat=r"combi")

# ---- cooking ---------------------------------------------------------------
add(r"kadai|wokie|wok (range|station|burner)|chinese range|wok cooking", "kadai-wok-stations", ["cooking-equipments"], top=EQK)
add(r"fryer|filtro|oil filtration|fry dump", "fryers", ["cooking-equipments"], top=EQK, notpat=r"frying pan|fry pan")
add(r"induction|\bhob\b|cooktop|cook top", "inductions", top=EQK, notpat=r"fryer|bratt|tilting")
add(r"bratt|tilting (pan|brat)", "bratt-pans", ["bulk-cooking"], top=EQK)
add(r"griddle|crepe|dosa|teppan", "griddle-crepe-equipments", top=EQK)
add(r"salamander", "salamander", ["grillers"], top=EQK)
add(r"shawarma|gyro|doner", "shawarma-machines", ["grillers"], top=EQK)
add(r"sous[- ]vide", "sous-vide-machines", top=EQK)
add(r"waffle|cone baker", "commercial-waffle-makers", top=EQK)
add(r"toaster|bun-t", "toasters", top=EQK)
add(r"idli|momo (steamer|maker)|rice steamer|steam-pro|dim ?sum|\bsteamer", "idli-momo-rice-steamers", top=EQK, notpat=r"coffee|espresso")
add(r"popcorn", "popcorn-machines", ["display-heating-equipment"], top=EQK)
add(r"cotton candy", "cotton-candy-machines", top=EQK)
add(r"tandoor", "tandoor", ["cooking-equipments"], top=EQK)
add(r"boiling kettle|steam kettle|soup kettle", "boiling-kettles-pans", ["bulk-cooking"], top=EQK)
add(r"cooking robot", "cooking-robots", top=EQK)

# ---- dishwashing -----------------------------------------------------------
add(r"conveyor.*dish ?wash|rack conveyor|flight[- ]type|conveyor (rack )?dish", "conveyor-dishwasher", top=EQK)
add(r"hood[- ]?type|hood dishwasher", "hoodtype-dishwasher", top=EQK)
add(r"pot (and|&)? ?pan wash|pot washer|utensil wash", "pot-and-pan-washer", top=EQK)
add(r"pre[- ]rinse|rinse unit", "pre-rinse-units", top=EQK)
add(r"glass ?wash|under ?counter (dish|glass)", "undercounter-dishwasher-glasswasher", ["bar-equipments"], top=EQK, notpat=r"conveyor")
add(r"cutlery polisher|glass polisher|polisher", "glass-cutlery-polishers", top=EQK)

# ---- holding / display (hot) ----------------------------------------------
add(r"milk boiler|water boiler|hot water (boiler|dispenser)|beverage heater", "milk-water-boiler", top=EQK)
add(r"bain ?marie", "bain-marie", ["display-heating-equipment"], top=EQK)
add(r"raclette", "heating-lamps-carving-station", top=EQK)
add(r"heating lamp|carving station|heat lamp", "heating-lamps-carving-station", top=EQK)
add(r"holding (cabinet|chamber|trolley)|hot ?box|thermobox|holding and transport", "holding-cabinets", ["display-heating-equipment"], top=EQK)
add(r"plate warmer|cup warmer|dish warmer", "plate-cup-warmer", ["display-heating-equipment"], top=EQK)
add(r"soup warmer|soup station", "soup-warmer", ["display-heating-equipment"], top=EQK)

# ---- bakery / dough --------------------------------------------------------
add(r"planetary", "planetary-mixers", ["food-preparation-machines"], top=EQK)
add(r"spiral (dough )?mixer", "spiral-mixers", ["bakery-dough-equipment"], top=EQK)
add(r"dough sheeter|pastry sheeter|dough roller", "dough-sheeter", top=EQK)
add(r"proofer|proving|proofing cabinet|retarder", "proofer", top=EQK, notpat=r"basket")
add(r"divider|rounder", "divider-rounders", top=EQK)
add(r"bread slicer|cake slicer|bun slicer", "bread-cake-slicers", top=EQK)
add(r"chocolate (melter|temper|fountain)|tempering", "chocolate-melters-equipments", top=EQK)

# ---- beverage / bar / coffee ------------------------------------------------
add(r"coffee (machine|maker)|espresso (machine|dg|sg)|super automatic|pratica", "coffee-machines", [], top=EQK, cur=["coffee-machines","grinders","coffee-machines-grinders","bar-equipments","beverage-bar-coffee-equipment"], notpat=r"grinder|brewer|filter coffee|urn|tool|kettle|flow-through")
add(r"stick blender|immersion|hand blender|blender|drink mixer|bar blender|vita ?prep|vitamix|omniblend", "commercial-blenders", ["food-preparation-machines","bar-equipments"], top=EQK, notpat=r"sharpener|juicer|extra jar")
add(r"filter coffee|batch brew|decoction|tea (brewer|maker)|coffee brewer", "tea-coffee-brewer", top=EQK, cur=["tea-coffee-brewer","coffee-machines","milk-water-boiler"], notpat=r"dispenser")

# ---- food-prep machines ------------------------------------------------------
add(r"vegetable peeler|potato peeler|peeler", "vegetable-peeler", ["food-preparation-machines"], top=EQK)
add(r"vacuum (pack|seal)|vacuum packer|packing machine", "vacuum-packaging-machines", top=EQK, notpat=r"distill|marinat|salting")
add(r"marinat|salting", "marination-machines", top=EQK)
add(r"dehydrator", "dehydrators", top=EQK)
add(r"sharpener", "electric-knife-sharpener", top=EQK, notpat=r"slicer|slice")
add(r"atta (kneading|kneader)|dough (kneader)|kneading machine", "dough-bakery-mixers", ["food-preparation-machines"], top=EQK)

# ---- hotel supplies --------------------------------------------------------
add(r"hair ?dryer|hand dryer|soap dispenser|shower mat|magnifying mirror", "bathroom-accessories-fixtures", top={"hotel-supplies"}, cur=["in-room-amenities","housekeeping-equipment","front-office-service-supplies"])
add(r"\bsafe\b|safe box|room lock|card guest room lock", "security-access-systems", top={"hotel-supplies"}, cur=["in-room-amenities","housekeeping-equipment","front-office-service-supplies"])

# ---- leftovers (the three 'Other' items) -------------------------------------
add(r"cruet", "table-accessories", ["salt-pepper-mills"], cur=["uncategorised"])
add(r"fondue", "serving-bowls-shared-dishes", ["chafing-dishes-buffet-displays"], cur=["uncategorised"])
add(r"katori", "bowls", ["serving-bowls-shared-dishes"], cur=["uncategorised"])

# ---- smallwares (generic parent buckets) -------------------------------------
add(r"squeeze (sauce )?bottle|fifo (squeeze )?bottle|fifo bottle", "squeeze-bottles-dispensers", ["dispensers-condiment-tools"], top={"smallwares"}, cur=["storage-organisation-tools","smallwares","kitchen-storage-tools"])
add(r"conical (mixing )?bowl|mixing bowl|conical colander|\bcolander", "mixing-bowls-colanders", ["kitchen-utensils-hand-tools"], top={"smallwares"}, cur=["kitchen-utensils-hand-tools","smallwares","kitchen-utensils-tools","pots-pans-cookware","storage-organisation-tools"])
add(r"food container|food canister|food carrier|insulated (food )?carrier|carrying pot", "food-containers-carriers", ["storage-organisation-tools"], top={"smallwares"}, cur=["pots-pans-cookware","storage-organisation-tools","cookware","kitchen-storage-tools","smallwares"])
add(r"ice tong|sugar tong|crocodile tong", "bar-beverage-tools", ["kitchen-utensils-tools"], top={"smallwares"}, cur=["kitchen-utensils-hand-tools","kitchen-utensils-tools"])
add(r"pizza peel", "pizza-accessories", ["baking-tools-pastry-accessories"], top={"smallwares"}, cur=["baking-tools-pastry-accessories"])
add(r"banneton|proofing basket|bread mould|loaf pan|muffin mould|cake mould|baking mat|measuring mat|baking tray|oven tray|dough storage", "baking-equipments-tools", ["baking-tools-pastry-accessories"], top={"smallwares"}, cur=["baking-tools-pastry-accessories","gn-pans-trays-hotel-pans"])

# ---- cookware (split + misfiled chafers / cast iron) --------------------------
CW = ["cookware","pots-pans-cookware"]
add(r"chafing dish|chafer|tureen", "chafing-dishes-buffet-displays", ["display-heating-equipment"], cur=CW)
for _cur, _need in ((CW, None), (["chafing-dishes-buffet-displays"], r"lava|cast iron|griddle grill|mini casserole|rectangular dish")):
    add(r"^(?!.*\bwith\b).*\blids?\b|lid hanger|lid cover", "lids-pot-accessories", cur=_cur, need=_need, notpat=r"\bpan\b|pot\b|casserole")
    add(r"steamer", "steamers", cur=_cur, need=_need)
    add(r"pasta separator|double boiler", "steamers", cur=_cur, need=_need, notpat=r"casserole")
    add(r"\bwok\b|kadai|kadhai|frying pan|fry ?pan|frypan|skillet|tawa|grill pan|griddle|paella|roasting pan|saut[eé] pan|shallow pan|conical pan|enamel pan|crepe", "woks-kadai-pans", cur=_cur, need=_need)
    add(r"sauce ?pan|saucier|milk pan|tapeli|butter warmer", "sauce-pans-milk-pans", cur=_cur, need=_need)
    add(r"casserole|stock ?pot|cook ?pot|cookopot|saucepot|dutch oven|biryani|handi|degchi|boiler|pot\b|pan\b|dish\b", "stock-pots-casseroles", cur=_cur, need=_need)
add(r"jhara|skimmer|ladle|spatula", "kitchen-utensils-tools", cur=CW)

# ---- misfiled items inside the utensils bucket
add(r"\bwok\b|kadhai|kadai", "woks-kadai-pans", cur=["kitchen-utensils-tools","kitchen-utensils-hand-tools"])
add(r"anti-?skid tray|skid tray|serving tray", "serving-trays", cur=["kitchen-utensils-tools","kitchen-utensils-hand-tools"])
add(r"bar mat|bar counter mat", "bar-beverage-tools", cur=["kitchen-utensils-tools","kitchen-utensils-hand-tools"])
add(r"banneton|proofing basket", "baking-equipments-tools", ["baking-tools-pastry-accessories"], cur=["storage-organisation-tools","bamboo-baskets"])

# ---- glassware vs cups (Ocean/Arcoroc glassware also holds cups, saucers, jugs)
DG = ["drinking-glasses"]
add(r"saucer|espresso cup|cappuccino cup|\bmug\b|coffee cup|tea cup|latte|caffe\b|barista|\bcup\b", "cups-mugs-saucers", ["coffee-tea-tools"], cur=DG, notpat=r"beer|britania|sundae|dessert|ice ?cream|condiment|soda|champagne")
add(r"jug|carafe|decanter|pitcher", "carafes-jugs-decanters", cur=DG)
add(r"sundae|dessert|ice ?cream|parfait|verrine|mousse|trifle|banana split|\bbowl\b|condiment|pudding|shooter", "dessert-specialty-glasses", cur=DG)
add(r"beer|pilsner|\bstein\b|lager|cervoise|biere", "beer-pilsner-glasses", cur=DG)
add(r"\bshot\b|liqueur|cordial|tequila|schnapps|\bmini\b", "shot-liqueur-glasses", cur=DG)
add(r"cocktail|martini|margarita|coupe|\bgin\b", "cocktail-martini-glasses", cur=DG)
add(r"wine|stemware|goblet|flute|champagne|cabernet|tulip|burgundy|bordeaux|chardonnay|\bvino\b|sherry|\bport\b|stem", "wine-stemware", cur=DG)
add(r"water|juice|mineral|soda|lassi", "water-juice-glasses", cur=DG)
add(r"tumbler|hi ?ball|high ?ball|long drink|\bh/?b\b|\bo/?f\b|rock|old fashioned|\bdof\b|glass", "tumblers-highballs", cur=DG)

# ---- tray families ------------------------------------------------------------
add(r"serving tray|anti-?skid tray|skid tray|amenity tray|sachet tray|golden tray|plastic tray|oval tray", "serving-trays", ["f-b-service-trolleys-room-service"], cur=["trays"], notpat=r"baking|condiment|cutlery")

# ---- food: canned goods sitting in frozen/sauces --------------------------------
add(r"baked beans|fruit cocktail|mushroom button|pineapple slice|tomato puree|\btin\b|\bcans?\b|canned", "canned-products", cur=["frozen-ingredients-iqf-products"], notpat=r"frozen|iqf")
add(r"\btin\b|\bcans?\b|canned", "canned-products", cur=["sauces-condiments-marinades"], notpat=r"frozen|iqf|sauce|ketchup")
add(r"cheese sauce|cheeze sauce", "sauces-condiments-marinades", ["dairy-chilled-ingredients"], cur=["dairy-chilled-ingredients"])
add(r"bread ?crumb", "bakery-ingredients", cur=["frozen-ingredients-iqf-products"])

# Smallwares (incl. cookware), Tableware and Food Packaging are retired from
# the store, the same way as Food and Beverage. Their category URLs and the
# former combined department URL redirect to /shop.
RETIRED_ROOTS = ["smallwares", "tableware", "food-packaging"]
RETIRED_CATEGORY_SLUGS = [
    "202-gn-pans-lids",
    "304-gn-pans-lids",
    "acrylic-containers",
    "acrylic-packaging-and-tin-boxes",
    "aluminium-container",
    "areca-leaf-plates",
    "bagasse-containers",
    "bagasse-plates-meal-trays",
    "bags-pouches",
    "baking-equipments-tools",
    "baking-tools-pastry-accessories",
    "bamboo-baskets",
    "bar-beverage-tools",
    "beverage-cereal-dispensers",
    "bottles",
    "bread-bags",
    "burger-box",
    "cake-box",
    "clamshell-boxes",
    "coffee-tea-tools",
    "coffee-tools-press",
    "compostable-bags",
    "cookware",
    "cup-carriers",
    "cup-dispensers-lid-organizers",
    "cups-lids-beverage-packaging",
    "customized-branded-packaging",
    "cutlery-straws",
    "dispensers-condiment-tools",
    "disposable-tableware",
    "food-box",
    "food-containers-carriers",
    "food-packaging",
    "fries-pouch",
    "glass-jar",
    "gloves-food-safety-consumables",
    "gn-pans-trays-hotel-pans",
    "jars-bottles-rigid-containers",
    "kitchen-storage-tools",
    "kitchen-utensils-hand-tools",
    "kitchen-utensils-tools",
    "knives-cutting-tools",
    "knives-tools",
    "kot-rolls-holders",
    "lids",
    "lids-pot-accessories",
    "matcha-specialty-tea-tools",
    "meal-trays",
    "measuring-mixing-tools",
    "measuring-portioning-tools",
    "mixing-bowls-colanders",
    "mixing-bowls-food-prep-containers",
    "non-woven-bags",
    "noodle-wok-box",
    "paper-and-corrugated-boxes",
    "paper-bags",
    "paper-cups",
    "paper-tray",
    "paper-tubs-and-bowls",
    "pet-glasses",
    "pet-jars",
    "pizza-accessories",
    "pizza-box",
    "plastic-containers",
    "plastic-food-pans",
    "plastic-paper-bagasse-containers",
    "pocket-thermometers",
    "polycarbonate-gn-pans-lids",
    "pots-pans-cookware",
    "reusable-glasses",
    "salt-pepper-mills",
    "sandwich-box",
    "sauce-pans-milk-pans",
    "sealing-cans",
    "smallwares",
    "squeeze-bottles-dispensers",
    "stand-up-pouches",
    "steamers",
    "stock-pots-casseroles",
    "storage-organisation-tools",
    "straws",
    "sushi-mats",
    "tamper-proof-containers",
    "tea-coffee-urns",
    "thermometers-food-safety-tools",
    "tin-boxes",
    "tissue-napkins-hygiene-paper",
    "tissue-paper",
    "toilet-roll",
    "trays",
    "weighing-scale",
    "woks-kadai-pans",
    "wooden-cutlery",
    "wrap-box",
    "wrapping-sealing-materials",
    "wraps-and-rolls",
    "beer-pilsner-glasses",
    "bowls",
    "carafes-jugs-decanters",
    "chafing-dishes-buffet-displays",
    "cocktail-martini-glasses",
    "cups-mugs-saucers",
    "cutlery-flatware",
    "dessert-specialty-glasses",
    "drinking-glasses",
    "plates",
    "serving-bowls-shared-dishes",
    "serving-platters-board",
    "serving-trays",
    "shot-liqueur-glasses",
    "table-accessories",
    "tableware",
    "tea-coffee-ware-sets",
    "tumblers-highballs",
    "water-juice-glasses",
    "wine-stemware",
    "cookware-smallwares-tableware",
]

# ---------------------------------------------------------------- secondary-only rules
# (regex, extra slug, current top-level gate). Applied after the primary is chosen.
ALSO = [
    (r"dustbin|pedal bin|waste bin|garbage|\bbin\b", "waste-recycling-systems", {"hotel-supplies"}),
    (r"chafer|chafing|buffet|tureen", "display-heating-equipment", {"tableware"}),
    (r"under ?-? ?counter", "undercounter-refrigerators", {"refrigeration"}),
    (r"glass door|glass-door|showcase", "visi-coolers", {"refrigeration"}, {"reach-in-refrigerators-freezers","undercounter-refrigerators","undercounter-freezer","chest-freezers","prep-refrigerated-counters"}),
]


# ---------------------------------------------------------------- engine
def main():
    report_dir = None
    if "--report" in sys.argv:
        report_dir = sys.argv[sys.argv.index("--report") + 1]
    prods = json.load(open(os.path.join(DATA, "products.json")))
    cats = json.load(open(os.path.join(DATA, "categories.json")))
    ov_path = os.path.join(DATA, "category-overrides.json")
    overrides = json.load(open(ov_path)) if os.path.exists(ov_path) else {}

    cm = {c["slug"]: c for c in cats}
    for slug, name, parent in NEW_CATEGORIES:
        if slug not in cm:
            c = {"slug": slug, "name": name, "parent": parent, "image": None, "count": 0}
            cats.append(c); cm[slug] = c
    for slug, parent in REPARENT.items():
        if slug in cm and (parent is None or parent in cm):
            cm[slug]["parent"] = parent
    for slug, name in RENAME.items():
        if slug in cm: cm[slug]["name"] = name

    def top_of(slug):
        s, seen = slug, set()
        while cm.get(s) and cm[s]["parent"] and s not in seen:
            seen.add(s); s = cm[s]["parent"]
        return s

    def ancestors(slug):
        out, s = [], slug
        while s in cm and s not in out:
            out.append(s); s = cm[s]["parent"]
            if not s: break
        return out

    changes = []
    unplaced = []
    for p in prods:
        prev = p.get("_orig_category") or p["category"]
        cur = p["category"]
        cur_top = top_of(cur)
        name = p["name"]
        primary, also, how = cur, [], "kept"
        ov = overrides.get(p["slug"])
        if ov:
            primary = ov.get("primary", primary); also = list(ov.get("also", [])); how = "override"
        else:
            for r in RULES:
                # Gate on the current category or any of its ancestors so mid-level
                # departments (e.g. smallwares under the combined department) still match.
                if r["top"] and not (r["top"] & set(ancestors(cur) or [cur])): continue
                if r["cur"] and cur not in r["cur"]: continue
                if not r["re"].search(name): continue
                if r["notpat"] and r["notpat"].search(name): continue
                if r["need"] and not r["need"].search(name): continue
                primary, also, how = r["primary"], list(r["also"]), "rule"
                break
            for pat, slug, gate, *allow in ALSO:
                if gate and not (gate & set(ancestors(primary) or [primary])): continue
                if allow and primary not in allow[0]: continue
                if re.search(pat, name, re.I) and slug not in also: also.append(slug)
            # leftover slug after the fryers category was lifted out of cooking
            if primary == "electric-gas-fryer":
                primary, how = "fryers", how + "+fryers"
                if "cooking-equipments" not in also:
                    also.append("cooking-equipments")
        # normalise secondaries
        anc = set(ancestors(primary))
        clean = []
        for s in also:
            if s not in cm or s == primary or s in anc or s in clean: continue
            clean.append(s)
        p["category"] = primary
        if clean: p["categories"] = clean
        else: p.pop("categories", None)
        changes.append((p["slug"], cur, primary, how, clean))

    # Fabricated products are quoted to order: no price, no cart.
    for p in prods:
        if "fabricated-products" in (ancestors(p["category"]) or [p["category"]]):
            p["quoteOnly"] = True
            p["price"] = None
            p["mrp"] = None
            for v in p.get("variants") or []:
                v["price"] = None
                v["mrp"] = None

    def brand_to_slug(brand):
        s = brand.lower().replace("&", "and")
        s = re.sub(r"[^a-z0-9]+", "-", s)
        return s.strip("-")

    def is_food(slug):
        return bool(set(ancestors(slug) or [slug]) & set(FOOD_CATEGORIES))

    # Drop the Food and Beverage department and every product in it.
    existing_retired_p = []
    existing_retired_b = []
    rp_path = os.path.join(DATA, "retired-products.json")
    rb_path = os.path.join(DATA, "retired-brands.json")
    if os.path.exists(rp_path):
        existing_retired_p = json.load(open(rp_path))
    if os.path.exists(rb_path):
        existing_retired_b = json.load(open(rb_path))

    kept, newly_retired = [], []
    for p in prods:
        if is_food(p["category"]):
            newly_retired.append(p)
            continue
        secs = [s for s in p.get("categories", []) if not is_food(s)]
        if secs:
            p["categories"] = secs
        else:
            p.pop("categories", None)
        kept.append(p)
    remaining_brands = {brand_to_slug(p["brand"]) for p in kept}
    retired_brands = sorted(set(existing_retired_b) | {
        brand_to_slug(p["brand"]) for p in newly_retired if brand_to_slug(p["brand"]) not in remaining_brands
    })
    retired_products = sorted(set(existing_retired_p) | {p["slug"] for p in newly_retired})
    prods = kept

    food_slugs = [c["slug"] for c in list(cats) if is_food(c["slug"])]
    for slug in food_slugs:
        if slug in cm:
            cats.remove(cm.pop(slug))

    # Drop the Smallwares category (every subcategory under it, including
    # cookware), the Tableware department and the Food Packaging department,
    # with every product in them.
    def descendants(slug):
        out = {slug} if slug in cm else set()
        changed = True
        while changed:
            changed = False
            for c in cats:
                if c["parent"] in out and c["slug"] not in out:
                    out.add(c["slug"]); changed = True
        return out

    gone = set()
    for root in RETIRED_ROOTS:
        gone |= descendants(root)
    retired_more = [p for p in prods if p["category"] in gone]
    prods = [p for p in prods if p["category"] not in gone]
    for slug in gone:
        cats.remove(cm.pop(slug))
    if "cookware-smallwares-tableware" in cm:
        cats.remove(cm.pop("cookware-smallwares-tableware"))
        gone.add("cookware-smallwares-tableware")
    if retired_more:
        left = {brand_to_slug(p["brand"]) for p in prods}
        retired_brands = sorted(set(retired_brands) | {
            brand_to_slug(p["brand"]) for p in retired_more if brand_to_slug(p["brand"]) not in left
        })
        retired_products = sorted(set(retired_products) | {p["slug"] for p in retired_more})
        newly_retired = newly_retired + retired_more

    # retire merged categories (their URLs redirect, see category-redirects.json)
    # FOOD_CATEGORIES is always written so a later re-run (when those
    # categories are already gone from the tree) cannot drop the redirects.
    redirects = {k: v for k, v in MERGED.items()}
    for slug in FOOD_CATEGORIES:
        redirects.setdefault(slug, None)
    for slug in RETIRED_CATEGORY_SLUGS:
        redirects.setdefault(slug, None)
    for slug in list(redirects):
        if slug in cm:
            dest = redirects[slug]
            leftover = [c for c in cats if c["parent"] == slug]
            for c in leftover:
                c["parent"] = dest or None
            assert not [p for p in prods if p["category"] == slug or slug in p.get("categories", [])], slug
            cats.remove(cm.pop(slug))
    # recount: membership = primary + secondaries, rolled up to ancestors
    for c in cats: c["count"] = 0
    for p in prods:
        members = set()
        for s in [p["category"]] + p.get("categories", []):
            if s not in cm:
                raise SystemExit(f"unknown category {s} on {p['slug']}")
            members.update(ancestors(s))
        for s in members: cm[s]["count"] += 1

    json.dump(prods, open(os.path.join(DATA, "products.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(redirects, open(os.path.join(DATA, "category-redirects.json"), "w"), indent=1)
    json.dump(retired_products, open(rp_path, "w"), indent=1)
    json.dump(retired_brands, open(rb_path, "w"), indent=1)
    json.dump(sorted(cats, key=lambda c: c["name"]), open(os.path.join(DATA, "categories.json"), "w"), ensure_ascii=False, separators=(",", ":"))

    if report_dir:
        os.makedirs(report_dir, exist_ok=True)
        json.dump(changes, open(os.path.join(report_dir, "changes.json"), "w"))
    n_sec = sum(1 for p in prods if p.get("categories"))
    moved = sum(1 for c in changes if c[1] != c[2])
    print(f"{len(prods)} products; primary changed: {moved}; with secondary categories: {n_sec}; retired products: {len(newly_retired)} (stored {len(retired_products)}); retired brands: {len(retired_brands)}")

if __name__ == "__main__":
    main()
