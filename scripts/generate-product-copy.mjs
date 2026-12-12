#!/usr/bin/env node
// Generates original product-page copy for the priority Pulse Pantry products.
// Every fact comes from the product's own name and spec table in data/shop/products.json:
// no invented specs, certifications, stats, reviews, delivery times or warranty terms.
// Output: data/shop/product-copy.json keyed by slug. Deterministic: same input, same output.
//   node scripts/generate-product-copy.mjs          # write the file
//   node scripts/generate-product-copy.mjs --check  # print stats only
import fs from "node:fs";
import { selectProducts, pathOf } from "./product-copy-select.mjs";

const OUT = new URL("../data/shop/product-copy.json", import.meta.url);
const BANNED = [/prockured/i, /modinary/i, /coldshell/i, /tier[ -]?[23]/i, /saki naka/i, /mumbai-based/i];

// ---------- helpers ----------
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (slug, salt, arr) => arr[hash(slug + "|" + salt) % arr.length];
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const list = (xs) => (xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);
const clean = (v) => String(v ?? "").replace(/\s+/g, " ").replace(/\s*-\s*$/, "").replace(/Pizzases/g, "pizzas").replace(/Lbses/g, "lbs").replace(/^([\d.]+)\s*L, \1 ltrs$/i, "$1 L").replace(/\bHigh - Density\b/gi, "high-density").replace(/(\w) - (\w)/g, "$1-$2").trim();
const lcFirst = (s) => (/^[A-Z][a-z]+\b/.test(s) && !/^[A-Z][a-z]*[A-Z]/.test(s) && /^(Single|Double|Two|Three|Four|One|Electric|Gas|Glass|Solid|Hinged|Sliding|Digital|Manual|Electronic|Mechanical|Touch|Stainless|Built|Dice|Cube|Gourmet|Half|Full|Flake|Nugget|Crescent|Top|Front|Automatic|Semi)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const an = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ");
const EMPTY = /^(--?|n\/?a|na|nil|none|null|-|\.|0)$/i;
const SKIP_NAMES = /^(brand|manufacturer|minimum order quantity|i deal in|procurement type|condition|warranty|certifications?|iso standards|country of origin|origin manufacture|packaging dimensions|shipping|product \d|products|available (product )?variants?|description|key features?|colou?r|color finish|business use|model( name| number|name\/number| code)?|series)$/i;
function facts(p) {
  const specs = p.specs.map((s) => ({ name: clean(s.name), value: clean(s.value) })).filter((s) => s.value && !EMPTY.test(s.value) && s.value.length < 160);
  const find = (re, valRe) => specs.find((s) => re.test(s.name) && !SKIP_NAMES.test(s.name) && (!valRe || valRe.test(s.value)))?.value;
  const f = {
    series: specs.find((s) => /^series$/i.test(s.name))?.value,
    capacity: find(/^(capacity|capcity|gross volume|net volume|volume|gross capacity|storage capacity|capacity \/ configuration)$/i),
    tank: find(/^(tank capacity|oil capacity|tank|bowl capacity|bowl volume|kneading capacity|vat size|boiler capacity|steam boiler capacity|coffee boiler capacity)$/i, /\d/),
    output: find(/(production capacity|ice production in 24|daily ice production|productivity|racks per hour|max racks per hour|dishes per hour|capacity per deck|meat capacity|processing capacity|^output|performance \(up to\)|output\/h|chilling yield|chilling capacity|toasting capacity|number of meals per day|capacity \(12)/i),
    trays: find(/^(trays|no of trays|tray capacity|gn pan capacity|rack capacity|tray \(600x400\)mm|number of positions & pitch|gn pans)$/i),
    bin: find(/^(bin capacity|bin storage|storage)$/i, /\d/),
    power: find(/^(power|power consumption|input power|electrical power max\.?|rated power|connected load|total power|total power load|electric power \(kw\)|total watts|watts?|wattage watt|standard watt|motor power|electrical load|max power required|compressor power|default installed power|power input)$/i, /\d/),
    voltage: find(/^(voltage|supply voltage|voltage \/ wattage|voltage \/ frequency|electricity|power supply|mains connection|electric rating|electrical supply|volt|electrical configurations|current \/ phase|phase|amps)$/i, /\d|phase|ph/i),
    fuel: find(/^(power type|power typw|power source|fuel type|power \(electric\/gas\)|heat system|heating system|operated by|electric)$/i),
    temp: find(/^(temperature range|temp range|temp\.? range|temperature|temp|operating temperature range|high temperature option|maximum temperature|tempreture range|lowest chamber temperature|max\. cooking temperature)$/i, /\d/),
    tmin: find(/^(min temp|operating temperature min\.)$/i),
    tmax: find(/^(max temp|operating temperature max\.)$/i),
    dims: find(/^(product dimensions?|dimensions( \(w × d × h\)| \(l×w×h\)| \(l × w × h\)| in mm|wxdxh)?|dimension( \(wxdxh\) mm)?|external dimensions|overall dimensions|net dimensions|dimentions \(lxwxh\)|outer dimensions w x d x h|size incl\. handle \(w × d × h\)|size)$/i, /\d/),
    material: find(/^(material|body material|main body material|construction|type of external material|material build|housing material|construction material|machine body|structure|body finish)$/i),
    refrigerant: find(/^(refrigerant|refrigerant type|refrigerant gas|refrigeration refrigerant)$/i),
    doors: find(/^(no\. of doors|doors|number of doors|no\. of doors|number and type of doors|door|door type|door configuration)$/i),
    shelves: find(/^(no\. of shelves|shelves|no of shelves|number and type of grids ?\(included\))$/i),
    drawers: find(/^(no of drawers|drawers)$/i),
    shelfSize: find(/^shelf size$/i),
    decks: find(/^(number of decks)$/i),
    deckSize: find(/^(deck size|baking surface|cooking surface|plate surface|work area dimension|chamber dimensions?.*|cooking compartment dimensions)$/i),
    baskets: find(/^(baskets|no of baskets?|number of fry baskets|basket configuration)$/i),
    groups: find(/^(group|no\. of groups)$/i),
    iceShape: find(/^(ice shape|ice type|ice cube)$/i),
    control: find(/^(control panel|contrrol panel|controller type|controls|control system|control type|control mode|display control|temperature control|operation type|operating mode|operation mode)$/i),
    insulation: find(/^(insulation thickness|insulation)$/i, /\d/),
    weight: find(/^(net weight|weight|net \/ gross weight)$/i, /\d/),
    water: find(/^(water inlet|water connection|water supply pressure|water pressure|inlet water supply pressure)$/i),
    blade: find(/^(blade diameter)$/i),
    programs: find(/^(menu programmes|cooking programs|recipes|recipe book)$/i),
    filtration: find(/^(filtration|filter)$/i),
    gasBtu: find(/^(total btu|btu per hour)$/i),
    icePerCycle: find(/^(ice produce per\/cycle)$/i),
  };
  if (!f.temp && (f.tmin || f.tmax)) f.temp = [f.tmin, f.tmax].filter(Boolean).join(" to ");
  const blob = (p.name + " " + specs.map((s) => s.value).join(" ")).toLowerCase();
  f.isGas = /\b(gas|lpg|png)\b/.test(((f.fuel || "") + " " + p.name).toLowerCase()) || !!f.gasBtu;
  f.isElectric = /electric/.test(((f.fuel || "") + " " + p.name).toLowerCase()) || (!!f.power && /w\b|kw/i.test(f.power) && !f.isGas);
  const v = ((f.voltage || "") + " " + (f.power || "")).toLowerCase();
  f.three = /3\s*(ph|phase|n)|three|415|400\s*v|380/.test(v);
  f.single = /1\s*(ph|phase|n)|single|23\d\s*v|22\d\s*v|24\d\s*v|220|230|240/.test(v);
  f.blob = blob;
  f.count = specs.length;
  return f;
}

// ---------- product types: what it is, who it is for, what it is used for ----------
// match: tested against lower-case name + category path. First match wins inside a department.
const T = (match, noun, what, audience, uses, plan, faq) => ({ match, noun, what, audience, uses, plan, faq });
// Extra FAQs worded around queries Search Console shows impressions for (positions 25-57).
const OVEN_FAQ = { q: (n) => "Is the " + n + " a good oven for a cafe, restaurant or baking?", a: (n, ty) => "It is built for commercial use and suits " + list(ty.audience) + ". Typical jobs include " + list(ty.uses) + ". If you are choosing between a convection, combi or deck oven for your menu, share what you bake and cook and we will help you pick." };
const ICE_FAQ = { q: (n) => "Is this ice machine suitable for a business or office?", a: (n, ty, f) => "Yes. It is a commercial ice machine" + (f.output ? " rated at " + f.output : "") + ", so it suits businesses that need a steady supply of ice, from bars, restaurants and hotels to office pantries and canteens. It needs a water inlet and a drain point nearby." };
const BLAST_FAQ = { q: (n) => "Should I get a blast chiller or a walk-in chiller?", a: (n, ty, f) => "They do different jobs. A blast chiller like the " + n + " brings freshly cooked food down to chilling temperature quickly, while a walk-in chiller or cold room is for storing large volumes once food is cold. Many central and banquet kitchens use both. Share your daily volume and space and we will suggest and quote the right set-up." };
const HOOD_FAQ = { q: (n) => "Where does a hood type dishwasher like this fit in the wash area?", a: (n, ty) => "A hood type dishwasher usually sits between a dirty dish landing table with a pre-rinse sink and a clean outlet table, so racks slide straight through. Plan a water inlet, a drain point and the power supply before installation." };
const GLASS_FAQ = { q: (n) => "Can the " + n + " work as an undercounter glass washer?", a: (n, ty, f) => "It is a compact glass washer meant for bars, cafes and restaurants" + (f.dims ? "; at " + f.dims + ", check the clear height and depth under your counter before ordering" : "") + ". It also needs a water inlet and a drain point close by." };
const PLANETARY_FAQ = { q: (n) => "What can a planetary mixer like this be used for?", a: (n, ty, f) => "A planetary mixer whisks, beats and kneads using interchangeable attachments" + (f.capacity || f.tank ? ", here with a listed capacity of " + (f.capacity || f.tank) : "") + ". Bakeries, cafes and hotels use it for cake batter, cream, meringue and lighter doughs." };
const BAIN_FAQ = { q: (n) => "What is a bain marie used for in a restaurant?", a: (n, ty) => "A bain marie keeps cooked food such as gravies, curries and rice hot in pans at the service counter, so it is ready to plate. It suits " + list(ty.audience) + "." };
const HOLD_FAQ = { q: (n) => "Is a hot holding cabinet the same as a hot cupboard?", a: (n) => "They do the same basic job: keep cooked food hot until it is served. A hot holding cabinet like the " + n + " is built to hold food at serving temperature for longer, which helps QSRs, banquet kitchens and delivery kitchens stage food ahead of the rush." };
const BLENDER_FAQ = { q: (n) => "Is the " + n + " a commercial blender for heavy use?", a: (n, ty, f) => "Yes, it is a commercial blender" + (f.power ? " rated at " + f.power : "") + ", meant for juice bars, cafes, bars and restaurants making smoothies, shakes, frozen drinks and purees through the day." };
const VEGCUT_FAQ = { q: (n) => "What does a commercial vegetable cutter do?", a: (n, ty) => "A vegetable cutter slices, grates, dices or juliennes vegetables in bulk, depending on the discs used, so prep teams in central kitchens, hotels, QSRs and canteens save hours of knife work." };
const TYPES = {
  Refrigeration: [
    T(/slush|granita/, "slush machine", "freezes and churns drinks into slush and keeps them ready to dispense", ["cafes", "QSRs", "cinemas and food courts", "bars"], ["frozen slush drinks and mocktails", "granita-style desserts", "summer drink menus"], "Leave ventilation space around the unit and keep it on a sturdy counter."),
    T(/froster|glass chill/, "glass froster", "chills glasses quickly right before a drink is poured", ["bars and pubs", "cocktail lounges", "hotel bars"], ["frosting glasses for beer and cocktails", "quick chilled glassware during service", "bar theatre for signature drinks"], "Fit it into the bar counter near a water and drain point if needed."),
    T(/blast/, "blast chiller", "pulls the temperature of freshly cooked or baked food down fast, far quicker than a regular fridge can", ["central kitchens", "hotel and banquet kitchens", "bakeries", "cloud kitchens that batch-cook"], ["chilling large batches of gravies, rice and stocks straight after cooking", "freezing pastry, dough and desserts ahead of service", "cook-chill prep for multi-outlet and delivery menus"], "Plan for ventilation space around the unit and keep it close to the cooking line so hot batches move straight in.", BLAST_FAQ),
    T(/saladette|prep counter|prep-refrigerated|pizza counter|sandwich/, "refrigerated prep counter", "combines a work surface with refrigerated storage underneath, so toppings and mise en place stay cold right where food is assembled", ["pizzerias", "QSRs", "sandwich and salad bars", "cloud kitchens"], ["assembling pizzas, wraps, bowls and salads during rush hours", "holding cut vegetables, sauces and proteins at the station", "cutting down trips to the walk-in or back-of-house fridge"], "It works best placed at the assembly point of the line, with hot equipment kept to the side rather than right next to it."),
    T(/back ?bar|bar-beverage|wine|bottle/, "back bar cooler", "keeps bottles and cans chilled under or behind the bar counter, within arm's reach of the bartender", ["bars and pubs", "restaurants with a bar counter", "cafes", "hotel lounges"], ["storing beer, soft drinks, mixers and water at serving temperature", "keeping garnish and syrups cool behind the counter", "stocking drinks for quick service during peak hours"], "Check the counter height and depth before ordering so the unit slides neatly under the bar top."),
    T(/pastry|cake|visi|display|showcase|merchandis/, "display chiller", "keeps food or drinks cold while putting them on show for customers", ["cafes", "bakeries and patisseries", "QSR counters", "hotel buffets and delis"], ["displaying cakes, pastries and desserts at the counter", "merchandising chilled drinks for grab-and-go sales", "keeping ready-to-eat items visible and cold through the day"], "Place it away from direct sunlight and oven exhaust so it holds temperature without working too hard."),
    T(/chest|deep freezer/, "chest freezer", "gives deep, top-opening frozen storage for bulk stock", ["restaurants", "cloud kitchens", "ice cream parlours", "caterers"], ["storing frozen meat, seafood, fries and frozen snacks in bulk", "keeping ice cream and frozen desserts", "backup freezing space during stock-up days"], "Leave a little gap at the back and sides for airflow, and keep it in a dry storage area."),
    T(/undercounter|under counter|drawer/, "undercounter refrigerator", "slides under a worktop so cold storage sits right at the cooking or prep station", ["restaurants", "cafes", "cloud kitchens", "hotel kitchens with tight lines"], ["keeping portioned proteins, dairy and sauces at the station", "saving floor space in compact kitchens", "acting as a worktop and a fridge at the same time"], "Measure the run under your counter, including leg height, before choosing a size."),
    T(/combo|chiller-freezer|chiller freezer/, "combination chiller-freezer", "puts chilled and frozen storage into one upright cabinet, so a small kitchen gets both from a single footprint", ["cafes", "cloud kitchens", "compact restaurant kitchens", "bakeries"], ["keeping daily chilled stock and frozen items side by side", "saving floor space where a separate freezer will not fit", "organised storage for small and mid-size menus"], "Keep clearance above and behind the cabinet, and allow space for the doors to swing open fully."),
    T(/freezer/, "upright freezer", "stores frozen stock in a tall cabinet with shelving, so it takes up little floor area", ["restaurants", "hotels", "cloud kitchens", "bakeries"], ["holding frozen meat, seafood and ready-to-fry products", "storing frozen dough, pastry and desserts", "organised frozen stock that is easy to rotate"], "Keep clearance above and behind the cabinet for the condensing unit to breathe."),
    T(/./, "upright refrigerator", "gives tall, shelved chilled storage while using little floor area", ["restaurants", "hotels", "cloud kitchens", "cafes", "bakeries"], ["storing dairy, vegetables, marinated meat and prepped components", "keeping daily stock organised by shelf", "back-of-house chilled storage next to the prep area"], "Keep clearance above and behind the cabinet, and allow space for the doors to swing open fully."),
  ],
  "Ice machines": [
    T(/water cooler|water dispenser|dispenser/, "commercial water cooler", "supplies chilled drinking water for staff and guests", ["offices and canteens", "restaurants", "hotels", "institutional kitchens"], ["chilled drinking water for staff areas and dining halls", "a steady supply of cold water during peak hours", "replacing bottled water in high-footfall spaces"], "Place it near a water line and a drain point if the model needs one."),
    T(/flake|nugget|scale/, "flake ice machine", "makes soft flake ice that packs and moulds around food", ["seafood and fish counters", "hotel buffets", "bars", "hospital and lab kitchens"], ["displaying fish and seafood on ice", "keeping buffet and salad displays cold", "blended drinks and quick chilling"], "It needs a water inlet and a drain close by, plus breathing space around the unit.", ICE_FAQ),
    T(/./, "commercial ice machine", "produces ice continuously and stores it in a bin, ready to scoop", ["bars and restaurants", "cafes", "hotels and banquet halls", "QSRs serving cold drinks"], ["ice for cold beverages, mocktails and cocktails", "chilling drinks and bottles for service", "ice for buffets and banquet set-ups"], "Plan for a water inlet, a drain point and good ventilation; ice output usually drops in hot rooms, so do not box it in.", ICE_FAQ),
  ],
  Ovens: [
    T(/speed|jet|merrychef|menumaster|microwave|turbo/, "speed oven", "combines fast heating methods to cook, reheat and finish food in a fraction of a regular oven's time", ["QSRs", "cafes", "cloud kitchens", "bars and kiosks"], ["reheating and toasting sandwiches, wraps and pizzas to order", "finishing par-cooked items quickly during rush hours", "running a hot menu from a small counter without a full kitchen"], "It sits on a counter, so check the electrical point and leave the recommended space around the vents."),
    T(/combi|rational|convotherm|icombi|steamer/, "combi oven", "cooks with dry heat, steam or a mix of the two, so one unit can roast, steam, bake and reheat", ["hotels and banquet kitchens", "fine-dine and multi-cuisine restaurants", "central kitchens", "institutional kitchens"], ["roasting meats and vegetables in volume", "steaming rice, dim sum and vegetables", "baking, regenerating and holding food for banquets"], "Combi ovens need a water inlet, a drain and usually a hood above, so plan them into the layout early.", OVEN_FAQ),
    T(/conveyor/, "conveyor oven", "moves food through a heated tunnel on a belt, so every item gets the same bake", ["QSR and pizza chains", "cloud kitchens", "food courts"], ["consistent pizza baking at volume", "toasting subs and sandwiches", "baking snacks with little staff training"], "Allow space at both ends of the belt for loading and unloading."),
    T(/pizza|forni|pizzamaster/, "pizza oven", "is built for high-heat pizza baking on a hot floor or stone", ["pizzerias", "cafes", "restaurants", "cloud kitchens with a pizza menu"], ["baking pizzas, calzones and flatbreads", "garlic bread, focaccia and baked starters", "high-volume pizza service for dine-in and delivery"], "Check whether your site supports the required power or gas and the exhaust above the oven before installation."),
    T(/conveyor/, "conveyor oven", "moves food through a heated tunnel on a belt, so every item gets the same bake", ["QSR and pizza chains", "cloud kitchens", "food courts"], ["consistent pizza baking at volume", "toasting subs and sandwiches", "baking snacks with little staff training"], "Allow space at both ends of the belt for loading and unloading."),
    T(/rotisserie|roast|grill/, "rotisserie oven", "roasts meat evenly as it turns", ["QSRs", "delis", "restaurants", "food courts"], ["roasting whole chickens", "grilled meats for wraps and platters", "front-of-house cooking that draws attention"], "Put it under an exhaust hood and plan a grease drain point."),
    T(/deck/, "deck oven", "bakes directly on heated decks for even bottom heat", ["bakeries", "pizzerias", "hotels", "cafes"], ["breads, buns and pizzas", "cakes, cookies and pastries", "batch baking for retail counters"], "Plan the power supply and exhaust, and leave space in front for loading peels and trays.", OVEN_FAQ),
    T(/./, "commercial convection oven", "circulates hot air with a fan so trays bake and roast evenly", ["bakeries", "cafes", "restaurants", "hotels", "cloud kitchens"], ["baking breads, cookies, puffs and cakes", "roasting vegetables and meats", "reheating trays of food for service"], "Check the electrical load and leave space around the oven for heat to escape.", OVEN_FAQ),
  ],
  Cooking: [
    T(/salamander/, "salamander", "is a high-heat overhead grill for browning, gratinating and finishing plates", ["fine-dine and continental restaurants", "hotels", "cafes"], ["browning gratins and baked pasta", "melting cheese and finishing plates quickly", "toasting bread and grilling small portions"], "It is often wall-mounted above the range, so plan the wall fixing and power point."),
    T(/griddle|plancha|fry top|hot plate/, "griddle", "gives a flat, heated plate for cooking directly on the surface", ["QSRs and burger joints", "cafes", "hotel breakfast lines", "cloud kitchens"], ["burger patties, eggs and pancakes", "toasting buns and grilling vegetables", "dosas, parathas and tawa items"], "Keep it under the exhaust hood and on a sturdy counter or stand."),
    T(/wokie|auto(matic)? (wok|cook)/, "automatic cooking machine", "stirs and cooks dishes automatically in a rotating pan, so one cook can run more orders at once", ["cloud kitchens", "QSRs", "Chinese and Indian kitchens", "canteens"], ["stir-fries, fried rice and noodles", "gravies and sabzis with a consistent stir", "keeping taste the same across shifts and outlets"], "Keep it under the exhaust and near a dedicated power point."),
    T(/induction/, "commercial induction cooker", "heats the pan directly through magnetic induction, with no open flame", ["cloud kitchens", "cafes", "hotels", "live counters"], ["stir-frying, sauteing and boiling", "live cooking counters at events", "kitchens moving away from gas"], "Use induction-compatible cookware and check the electrical supply before installation."),
    T(/sous ?vide/, "sous vide circulator", "holds a water bath at a precise temperature for sous vide cooking", ["fine-dine restaurants", "hotels", "central kitchens"], ["cooking vacuum-packed meat and fish to an exact doneness", "batch-cooking proteins ahead of service", "holding food at a steady temperature"], "Use it with a suitable water bath container and a vacuum packer."),
    T(/tilting|bratt|kettle|boiling|bulk|steam jacketed/, "bulk cooking unit", "cooks large batches in one vessel, saving time and labour", ["central kitchens", "institutional and industrial canteens", "hotels and banquet kitchens", "caterers"], ["cooking gravies, dal and curries in bulk", "boiling and simmering stocks", "large batch cooking for banquets"], "Plan a drain point in front of the unit and enough floor space to tilt or empty it."),
    T(/toast/, "commercial toaster", "toasts bread and buns at volume", ["hotel breakfast buffets", "cafes", "QSRs"], ["toast for breakfast service", "toasting burger buns", "sandwich prep"], "Keep it on a stable counter near a dedicated power point."),
    T(/panini|contact|sandwich/, "contact grill", "presses and grills food between two heated plates", ["cafes", "QSRs", "sandwich bars"], ["grilled sandwiches and paninis", "grilling patties and vegetables", "toasting wraps"], "It works well on a front counter close to the assembly area."),
    T(/shawarma|doner|gyro/, "shawarma machine", "roasts stacked meat on a vertical spit", ["shawarma and Lebanese outlets", "QSRs", "food courts"], ["shawarma and doner", "grilled meats for wraps and platters", "front-of-house cooking"], "Keep it under an exhaust and plan the gas or power point."),
    T(/grill|charbroil|char broil/, "grill", "cooks food over direct heat for char marks and grilled flavour", ["restaurants", "steakhouses", "QSRs", "hotels"], ["grilling meats, fish and vegetables", "burgers and skewers", "char-grilled platters"], "Install it under an exhaust hood and plan for grease management."),
    T(/rice|steam/, "commercial steamer", "cooks food with steam in bulk", ["institutional kitchens", "hotels", "restaurants", "caterers"], ["steaming rice and idlis", "steaming vegetables and dim sum", "batch cooking for canteens"], "Plan the water and drain connections near the unit."),
    T(/range|burner|bhatti|hob|stove/, "cooking range", "gives multiple cooking points on one frame for the main hot line", ["restaurants", "hotels", "cloud kitchens", "canteens"], ["daily pan cooking, boiling and frying", "running several dishes at once", "the main hot line of a commercial kitchen"], "Place it under the exhaust hood and plan the gas line from the gas bank."),
    T(/pasta/, "pasta cooker", "boils pasta and noodles in baskets with steady water temperature", ["Italian restaurants", "cafes", "cloud kitchens"], ["cooking pasta to order", "blanching vegetables", "noodles and dumplings"], "It needs a water inlet and drain close by."),
    T(/waffle|crepe|cone/, "waffle and crepe machine", "bakes waffles or crepes on heated plates", ["dessert cafes", "QSRs", "hotel breakfast lines"], ["waffles and crepes", "dessert menus", "breakfast service"], "Keep it on a stable counter near a power point."),
    T(/./, "commercial cooking unit", "handles everyday hot-line cooking in a professional kitchen", ["restaurants", "cafes", "cloud kitchens", "hotels"], ["preparing hot dishes to order", "batch cooking during prep", "supporting the main cooking line"], "Plan the power or gas point and the exhaust above it."),
  ],
  Fryers: [
    T(/pressure/, "pressure fryer", "fries under pressure, which shortens frying time and keeps food moist inside", ["fried chicken outlets", "QSRs", "food courts"], ["fried chicken", "crispy fried snacks in volume", "consistent fry results across shifts"], "Install it under an exhaust hood with fire safety in place, and plan oil filtering and disposal."),
    T(/./, "commercial fryer", "deep-fries food in a temperature-controlled oil tank", ["QSRs", "restaurants", "cloud kitchens", "food courts"], ["french fries, nuggets and fried chicken", "pakoras, samosas and fried snacks", "fried starters for dine-in and delivery"], "Install it under an exhaust hood, keep it away from water sources, and plan how oil will be filtered and disposed of."),
  ],
  Bakery: [
    T(/prov|proof/, "proofer", "keeps dough at a controlled warmth and humidity so it rises evenly", ["bakeries", "hotels", "cafes", "pizzerias"], ["proofing bread, buns and croissants", "consistent rise before baking", "managing dough schedules"], "Keep it close to the oven so proofed trays move straight in."),
    T(/temper/, "chocolate tempering machine", "melts and holds chocolate at a controlled temperature for tempering", ["patisseries", "chocolatiers", "bakeries", "hotel pastry kitchens"], ["tempering chocolate for bonbons and bars", "coating and enrobing", "holding melted chocolate through production"], "Keep it in a cool pastry section away from ovens."),
    T(/cake cut/, "cake cutting machine", "cuts cakes into even portions", ["bakeries", "patisseries", "cafes", "hotel pastry kitchens"], ["portioning round and sheet cakes", "consistent slices for retail counters", "faster packing of cake portions"], "Keep it on a stable counter in the packing area."),
    T(/sheeter/, "dough sheeter", "rolls dough to an even thickness much faster than by hand", ["bakeries and patisseries", "hotels", "pizzerias"], ["laminated pastry and croissants", "pizza bases and flatbreads", "fondant and cookie dough"], "It needs a long, clear space for the belts to fold out."),
    T(/planetary/, "planetary mixer", "whisks, beats and kneads in a bowl using interchangeable attachments", ["bakeries", "cafes", "hotels", "patisseries"], ["cake batter, cream and meringue", "cookie dough and lighter bread doughs", "mashing and mixing fillings"], "Place it on a level, sturdy surface near a power point, with room to lower and remove the bowl.", PLANETARY_FAQ),
    T(/spiral|mixer|kneader/, "dough mixer", "mixes and kneads dough in batches", ["bakeries", "pizzerias", "hotels", "central kitchens"], ["kneading bread and pizza dough", "mixing batters and fillings", "batch dough prep"], "Place it on a level floor near a power point, with space to remove the bowl."),
    T(/rotary|rack oven/, "rack oven", "bakes a full trolley of trays at once with even hot air", ["large bakeries", "central kitchens", "hotels"], ["high-volume bread and bun baking", "cookies and rusks", "batch baking for retail outlets"], "Plan power, exhaust and floor space for the trolley to roll in."),
    T(/deck|oven/, "bakery oven", "bakes breads, cakes and pastries with controlled heat", ["bakeries", "cafes", "hotels", "patisseries"], ["breads and buns", "cakes, cookies and pastries", "batch baking for the counter"], "Plan the electrical supply and exhaust, and leave room in front for loading trays.", OVEN_FAQ),
    T(/divider|rounder/, "dough divider", "portions dough into equal pieces", ["bakeries", "pizzerias", "central kitchens"], ["portioning bun and roll dough", "pizza dough balls", "consistent piece weights"], "Keep it next to the mixer and proofer for an easy dough flow."),
    T(/slicer/, "bread slicer", "slices loaves evenly", ["bakeries", "cafes", "hotels"], ["slicing bread loaves", "sandwich prep", "retail bread counters"], "Keep it on a stable counter in the packing area."),
    T(/./, "bakery machine", "speeds up a stage of bakery production", ["bakeries", "cafes", "hotels"], ["dough and batter prep", "baking prep", "batch production"], "Plan the power point and work space around it."),
  ],
  "Food prep": [
    T(/vegetable cutter|veg(etable)? .*cutter/, "vegetable cutter", "slices, grates, dices or juliennes vegetables in bulk using interchangeable discs", ["central kitchens", "hotels", "QSRs", "canteens"], ["slicing onions, tomatoes and cucumbers", "grating carrots, cabbage and cheese", "dicing and julienne cuts for salads and gravies"], "Plan space on the prep table next to the wash sink, and keep the discs organised and stored safely.", VEGCUT_FAQ),
    T(/(?<!vegetable )cutter|katana|blixer/, "cutter mixer", "chops, minces, emulsifies and blends in a single bowl", ["central kitchens", "hotels", "restaurants", "meat and fish processing units"], ["mincing meat and making kebab mixes", "pastes, chutneys and emulsions", "chopping vegetables in bulk"], "Place it close to the prep sink and a power point."),
    T(/vegetable|veg|peeler/, "vegetable preparation machine", "takes the slicing, peeling or cutting of vegetables off the prep team", ["central kitchens", "hotels", "QSRs", "canteens"], ["slicing onions and tomatoes", "peeling and cutting vegetables in bulk", "speeding up daily prep"], "Plan the space on the prep table, and a drain if the machine uses water."),
    T(/slicer/, "meat and food slicer", "cuts meat, cheese and vegetables into even slices", ["delis", "hotels", "restaurants", "sandwich outlets"], ["slicing cold cuts and cheese", "thin slicing vegetables", "portioning meat for service"], "Keep it on a sturdy counter and train staff on blade guards and cleaning."),
    T(/cutter|katana|bowl/, "cutter mixer", "chops, minces, emulsifies and blends in a single bowl", ["central kitchens", "hotels", "restaurants", "meat and fish processing units"], ["mincing meat and making kebab mixes", "pastes, chutneys and emulsions", "chopping vegetables in bulk"], "Place it close to the prep sink and a power point."),
    T(/veg|vegetable|robot coupe|cl \d|food processor/, "vegetable preparation machine", "slices, dices, grates and juliennes vegetables in bulk", ["central kitchens", "hotels", "QSRs", "canteens"], ["slicing onions and tomatoes", "dicing and grating vegetables", "speeding up daily prep"], "Plan the space on the prep table and keep spare discs organised."),
    T(/saw/, "bone saw", "cuts through frozen meat and bone with a band blade", ["butcheries", "meat processing units", "hotels", "central kitchens"], ["portioning bone-in meat", "cutting frozen meat and fish blocks", "steaks and chops for service"], "Keep it in the meat prep area and train staff on blade guards and cleaning."),
    T(/mincer|meat|grinder/, "meat mincer", "grinds meat for keema, patties and fillings", ["butcheries", "QSRs", "hotels", "restaurants"], ["mincing meat for keema and kebabs", "burger patty mixes", "fillings and sausages"], "Keep it near the meat prep area with chilled storage close by."),
    T(/pasta|imperia|marcato/, "pasta machine", "rolls and cuts fresh pasta", ["Italian restaurants", "hotels", "cafes"], ["fresh pasta sheets", "noodles and fettuccine", "ravioli prep"], "Keep it on a sturdy counter in the prep area."),
    T(/mixer|planetary/, "planetary mixer", "mixes batters, doughs and creams with interchangeable attachments", ["bakeries", "hotels", "cafes", "central kitchens"], ["mixing cake batter and cream", "kneading light doughs", "mashing and blending"], "Place it on a level surface near a power point."),
    T(/vacuum|pack/, "vacuum packing machine", "seals food in vacuum bags to extend shelf life", ["central kitchens", "hotels", "cloud kitchens"], ["vacuum sealing marinated meat", "portion packing", "sous vide prep"], "Keep it in the packing or prep area near a power point."),
    T(/./, "food preparation machine", "takes repetitive prep work off the team", ["restaurants", "hotels", "central kitchens", "cloud kitchens"], ["daily mise en place", "batch prep", "consistent cuts and mixes"], "Plan the counter space and power point near the prep sink."),
  ],
  Beverage: [
    T(/roaster/, "coffee roaster", "roasts green coffee beans in small batches", ["specialty cafes", "coffee roasters", "hotels"], ["roasting beans in-house", "trying new roast profiles", "supplying fresh beans to your own outlets"], "Plan exhaust for roasting smoke and a dedicated power point."),
    T(/sanitiz|sanitis/, "glassware sanitizer", "rinses and sanitizes glassware behind the bar", ["bars and pubs", "cafes", "hotel bars"], ["rinsing glasses between pours", "keeping glassware clean during service", "speeding up bar turnaround"], "Mount it on the bar counter with a water and drain connection."),
    T(/grinder/, "coffee grinder", "grinds coffee beans fresh for espresso or brewing", ["cafes", "coffee bars", "hotels", "restaurants"], ["grinding beans for espresso", "consistent dose and grind size", "fresh coffee through the day"], "Keep it next to the espresso machine on a stable counter."),
    T(/espresso|group|coffee machine|cappuccino|carimali|astoria|casadio|fiamma|elektra|crem|gemilai/, "espresso machine", "pulls espresso shots and steams milk for coffee drinks", ["cafes", "coffee bars", "hotels", "restaurants"], ["espresso, cappuccino and lattes", "milk-based coffee for dine-in and takeaway", "high-volume coffee service"], "It needs a water line, a drain and a dedicated power point, ideally with a water filter."),
    T(/blend/, "commercial blender", "blends drinks, smoothies and sauces at high speed", ["juice bars", "cafes", "bars", "restaurants"], ["smoothies and shakes", "frozen cocktails and mocktails", "purees and sauces"], "Keep it on a stable counter; a sound enclosure helps in front-of-house use.", BLENDER_FAQ),
    T(/juic|press/, "commercial juicer", "extracts fresh juice from fruit and vegetables", ["juice bars", "cafes", "hotels", "health food outlets"], ["fresh juices to order", "cold-pressed juice", "hotel breakfast juice"], "Keep it near a sink for quick cleaning between batches."),
    T(/soft serve|ice cream|gelato|slush|granita|frozen/, "frozen dessert machine", "freezes and dispenses frozen desserts or drinks", ["dessert cafes", "QSRs", "ice cream parlours"], ["soft serve and frozen desserts", "slushes and frozen drinks", "dessert counters"], "Leave space around the unit for ventilation."),
    T(/brew|filter|animo|urn|boiler/, "coffee brewer", "brews coffee or hot water in batches", ["hotels", "offices and canteens", "cafes", "banquets"], ["batch filter coffee", "hot water for tea", "buffet beverage stations"], "Plan the water connection and power point."),
    T(/./, "beverage machine", "prepares drinks at commercial volumes", ["cafes", "bars", "restaurants", "hotels"], ["beverage service", "drink prep at the counter", "high-volume drink service"], "Plan the power, water and drain points near the counter."),
  ],
  Dishwashing: [
    T(/conveyor|flight/, "conveyor dishwasher", "moves racks through wash and rinse zones continuously", ["large hotels", "institutional canteens", "banquet kitchens"], ["high-volume dishwashing", "cleaning trays and plates continuously", "banquet and canteen service"], "Plan water, drain, power and exhaust connections, and space for dirty and clean tables at each end."),
    T(/hood|pass|dome/, "hood type dishwasher", "washes racks under a lifting hood for fast, high-volume cycles", ["restaurants", "hotels", "banquet kitchens", "cloud kitchens"], ["washing plates, glasses and cutlery in racks", "fast turnaround at peak hours", "pairing with dish landing tables"], "Plan it with an inlet and outlet table, a drain point and a water inlet.", HOOD_FAQ),
    T(/glass/, "commercial glass washer", "washes glasses quickly with gentle cycles", ["bars", "cafes", "restaurants", "hotels"], ["washing glassware behind the bar", "quick cycles for steady glass supply", "cleaning cups and small items"], "Fit it under the bar counter near a drain and water inlet.", GLASS_FAQ),
    T(/faucet|spray|rinse|t&s|tap/, "pre-rinse unit", "sprays food scraps off before dishes go into the dishwasher", ["restaurants", "hotels", "cloud kitchens", "canteens"], ["pre-rinsing plates and pans", "filling pots", "keeping the wash area moving"], "Mount it over the pre-rinse sink with the right hot and cold connections."),
    T(/./, "commercial dishwasher", "washes plates, glasses and cutlery in racks with short cycles", ["restaurants", "cafes", "hotels", "cloud kitchens"], ["washing plates, glasses and cutlery", "quick turnaround during service", "hygienic cleaning"], "Plan the water inlet, drain point and power supply."),
  ],
  Holding: [
    T(/bain/, "bain marie", "keeps cooked food hot in pans over heated water or a heated well", ["restaurants", "hotels", "caterers", "QSRs"], ["holding gravies and curries hot", "buffet and counter service", "keeping food ready during service"], "Place it on the service counter near a power point.", BAIN_FAQ),
    T(/lamp|strip|heat light/, "heat lamp", "keeps plated food warm at the pass", ["restaurants", "hotels", "QSRs"], ["keeping plates warm before pickup", "holding fried items", "pass-through service"], "Mount it above the pass at the right height."),
    T(/cabinet|holding|alto|henny|proof/, "hot holding cabinet", "holds cooked food at serving temperature for longer without drying it out", ["QSRs", "banquet and hotel kitchens", "cloud kitchens", "caterers"], ["holding fried chicken and cooked proteins", "staging banquet meals", "keeping delivery orders hot"], "Plan a power point and keep it close to where food is plated or packed.", HOLD_FAQ),
    T(/./, "hot display", "keeps food warm while showing it to customers", ["bakeries", "cafes", "QSRs", "hotels", "food courts"], ["displaying hot snacks and pastries", "holding food at the counter", "grab-and-go service"], "Put it on the counter near a power point and away from drafts."),
  ],
};

// ---------- sentences ----------
function shortName(p) {
  const brand = p.brand;
  let n = p.name.replace(/\s+/g, " ").split(/\s[|–—]\s|\s-\s|,|\s\(|\swith\s|\sfor\s/i)[0].trim();
  if (n.length > 60) n = n.slice(0, 60).replace(/\s\S*$/, "");
  if (!n.toLowerCase().startsWith(brand.toLowerCase().split(/[\s&-]/)[0]) && !p.ownBrand) n = brand + " " + n;
  return n;
}
function powerPhrase(f) {
  const bits = [];
  if (f.isGas && !f.isElectric) bits.push("It runs on gas" + (/wood/i.test(f.blob) ? " or wood" : "") + (f.gasBtu ? " (" + f.gasBtu + " total)" : ""));
  else if (f.isGas && f.isElectric) bits.push("It is listed with both gas and electric operation");
  if (f.power) bits.push((bits.length ? "and is rated at " : "It is rated at ") + f.power);
  if (f.voltage && f.voltage !== f.power) bits.push((bits.length ? "on " : "It is specified for ") + f.voltage);
  let s = bits.join(" ");
  if (!s) return "";
  s += ".";
  if (f.three) s += " That points to a three-phase supply, so it is worth checking the site's electrical load before it arrives.";
  else if (f.single && !f.isGas) s += " That is a single-phase supply, which most commercial sites already have.";
  return s;
}
function specSentences(p, f, ty) {
  const s = [];
  const cap = f.capacity || f.tank;
  if (cap) s.push(pick(p.slug, "cap", ["Capacity is listed as " + cap + ".", "It offers " + cap + " of capacity.", "The listed capacity is " + cap + "."]));
  if (f.output) s.push("Output is rated at " + f.output + ".");
  if (f.trays) s.push("It takes " + f.trays + (/tray|gn|pan|rack|position/i.test(f.trays) ? "" : " trays") + ".");
  if (f.temp) s.push(pick(p.slug, "tmp", ["It works in a temperature range of " + f.temp + ".", "The temperature range is " + f.temp + "."]));
  if (f.doors || f.shelves || f.drawers) {
    const d = [f.doors && (/^\d+$/.test(f.doors) ? f.doors + (f.doors === "1" ? " door" : " doors") : lcFirst(f.doors)), f.drawers && (/^\d+$/.test(f.drawers) ? f.drawers + " drawers" : f.drawers), f.shelves && (/^\d+$/.test(f.shelves) ? f.shelves + " shelves" : lcFirst(f.shelves))].filter(Boolean);
    s.push("Layout: " + list(d) + (f.shelfSize ? ", with shelves measuring " + f.shelfSize : "") + ".");
  }
  if (f.decks) s.push("It has " + lcFirst(f.decks) + (f.deckSize ? ", each " + f.deckSize : "") + ".");
  else if (f.deckSize) s.push("The working area is " + f.deckSize + ".");
  if (f.baskets) s.push(/^\d+$/.test(f.baskets) ? "It comes with " + f.baskets + (f.baskets === "1" ? " basket." : " baskets.") : "Basket set-up: " + lcFirst(f.baskets) + ".");
  if (f.groups) s.push("It is a " + f.groups.replace(/groups?/i, "").trim() + "-group machine.");
  if (f.iceShape) s.push("It makes " + lcFirst(f.iceShape).replace(/^flakes$/i, "flake") + " ice" + (f.bin ? ", with " + f.bin + " of bin storage" : "") + ".");
  else if (f.bin) s.push("Bin storage is " + f.bin + ".");
  if (f.programs) s.push("It stores " + f.programs + " programmes.");
  if (f.filtration) s.push("Oil filtration: " + lcFirst(f.filtration) + ".");
  const pw = powerPhrase(f);
  if (pw) s.push(pw);
  if (f.control) s.push("Controls: " + f.control + ".");
  if (f.material) s.push("Build: " + f.material + (/steel|ss|304|aisi/i.test(f.material) ? ", which is easy to wipe down in a busy kitchen." : "."));
  if (f.insulation) s.push(/^\d+(\.\d+)?\s*mm$/i.test(f.insulation) ? "Insulation is " + f.insulation + " thick." : "Insulation: " + f.insulation + ".");
  if (f.refrigerant) s.push("It uses " + f.refrigerant + " refrigerant.");
  if (f.dims) s.push("Overall size is " + f.dims + (/mm|cm|inch|"/i.test(f.dims) ? "" : " (as listed)") + (f.weight ? ", and it weighs " + f.weight : "") + ".");
  else if (f.weight) s.push("It weighs " + f.weight + ".");
  if (f.water) s.push("Water connection: " + f.water + ".");
  return s;
}
function buildCopy(sel) {
  const { p, dept } = sel;
  const f = facts(p);
  const types = TYPES[dept] || TYPES.Cooking;
  const nameHay = p.name.toLowerCase();
  const catHay = pathOf(p.category).join(" ").toLowerCase();
  let ty = types.find((t) => t.match.source !== "." && t.match.test(nameHay)) || types.find((t) => t.match.source !== "." && t.match.test(catHay)) || types[types.length - 1];
  // a cabinet that only goes down to positive temperatures is a refrigerator, not a freezer
  if (/freezer/i.test(p.name) && !/chiller/i.test(p.name) && ty.noun === "undercounter refrigerator") ty = { ...ty, noun: "undercounter freezer" };
  if (ty.noun === "upright freezer" && f.temp && !/-s*d|−s*d/.test(f.temp) && !/freez/i.test(p.name)) ty = types[types.length - 1];
  const sn = shortName(p);
  const brandBit = p.ownBrand ? "" : "from " + p.brand + (f.series ? "'s " + f.series : "");
  const capBit = f.capacity ? " with " + f.capacity + " of capacity" : f.output ? " rated at " + f.output : "";
  const quote = p.quoteOnly || !p.price;

  const p1 = pick(p.slug, "o", [
    "The " + sn + " is " + an(ty.noun) + ty.noun + " " + brandBit + capBit + ". It " + ty.what + ".",
    sn + " is a commercial " + ty.noun.replace(/^commercial /, "") + " " + brandBit + capBit + ". In simple terms, it " + ty.what + ".",
    "Looking for a dependable " + ty.noun + "? The " + sn + " " + brandBit.replace(/^from/, "comes from") + (brandBit ? " and " : " ") + ty.what + (capBit ? ", " + capBit.trim() : "") + ".",
  ]) + " " + pick(p.slug, "a", ["It is a good fit for ", "It suits ", "We usually recommend it for "]) + list(ty.audience) + ".";

  const specs = specSentences(p, f, ty);
  const p2 = (pick(p.slug, "k", ["Here is what the spec sheet says, in plain words. ", "The key numbers, in plain words: ", "What you get, going by the listed specs: "]) + specs.join(" ")).trim();

  const p3 = pick(p.slug, "u", ["Typical uses include ", "Kitchens put it to work for ", "Day to day, it handles "]) + list(ty.uses) + ". " + ty.plan + " " +
    pick(p.slug, "c", [
      "If you are setting up a new kitchen, Kitchen Pulse can plan it into the full layout along with the exhaust, gas and electrical work.",
      "Kitchen Pulse can also fit it into a complete kitchen plan, so the space, power and ventilation are sorted before it arrives.",
      "Building or upgrading a kitchen? Our team plans equipment like this together with the layout, MEP and ventilation, so nothing is an afterthought.",
    ]);

  const faqs = [];
  const nm = sn;
  // 1. power / gas
  if (f.isGas || f.power || f.voltage) {
    let a = "";
    if (f.isGas && !f.isElectric) a = "The " + nm + " runs on gas" + (f.gasBtu ? ", with a listed total of " + f.gasBtu : "") + ". It needs a proper gas connection, and Kitchen Pulse can plan the gas line and gas bank for your kitchen.";
    else {
      a = f.power ? "Going by the specs, it is rated at " + f.power + (f.voltage && f.voltage !== f.power ? " on " + f.voltage : "") + "." : "Going by the specs, it is specified for " + f.voltage + ".";
      if (f.isGas) a += " The specs also mention gas, so plan a gas point alongside the electrical connection.";
      if (f.three) a += " That means a three-phase supply, so check your sanctioned load before installation.";
      else if (f.single) a += " A standard single-phase commercial point should be enough.";
      a += " We are happy to check your site's electrical capacity during planning.";
    }
    faqs.push({ q: "What power or gas supply does the " + nm + " need?", a });
  }
  // 2. capacity / output
  const capA = [f.capacity && "a capacity of " + f.capacity, f.tank && f.tank !== f.capacity && "a tank or bowl capacity of " + f.tank, f.output && "a rated output of " + f.output, f.trays && "space for " + f.trays + (/tray|gn|pan|rack|position/i.test(f.trays) ? "" : " trays"), f.shelves && (/^\d+$/.test(f.shelves) ? f.shelves + " shelves" : f.shelves), f.bin && f.bin + " of bin storage"].filter(Boolean);
  if (capA.length) faqs.push({ q: pick(p.slug, "fq2", ["How much can the " + nm + " handle?", "What is the capacity of the " + nm + "?"]), a: "Per the listed specs, it offers " + list(capA) + ". If you are unsure whether that matches your covers or daily volume, share your menu and expected orders and we will help you size it." });
  // 3. kitchen fit
  if (ty.faq) faqs.push({ q: ty.faq.q(nm), a: ty.faq.a(nm, ty, f) });
  else faqs.push({ q: "What kind of kitchen is the " + nm + " suited for?", a: "It suits " + list(ty.audience) + ", especially for " + ty.uses[0] + "." + (f.dims ? " At " + f.dims + ", measure your space and door openings before ordering." : "") + " " + ty.plan });
  // 4. quote
  faqs.push({ q: pick(p.slug, "fq4", ["Can I get a bulk or project quote?", "How do I get a quote for several units or a full kitchen?"]),
    a: (quote ? "This item is priced on request. " : "The price shown is per unit and excludes GST. ") + "For bulk orders, multiple outlets or a complete kitchen fit-out, tap Get a quote to message us on WhatsApp with the product name filled in, or use our contact page. We will come back with a quote for your exact requirement." });

  // meta
  const model = p.model && p.model.length <= 22 && p.model.length >= 3 && /[a-z]/i.test(p.model) && /\d/.test(p.model) && !/^\d{6,}/.test(p.model) && !/^(RE|ES|ESPRSO|SANTOS|CFER)/.test(p.model) ? p.model : null;
  let title = p.ownBrand ? sn : (p.ownBrand ? "" : p.brand + " ") + (model || sn.replace(new RegExp("^" + p.brand.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&") + "\\s*", "i"), ""));
  const tn = " " + ty.noun.replace(/^commercial /, "");
  if (!title.toLowerCase().includes(ty.noun.split(" ").pop())) title += tn;
  if (title.length > 52) title = title.slice(0, 52).replace(/\s\S*$/, "");
  title = title.trim() + " | Kitchen Pulse";
  const keyFacts = [f.capacity || f.output || f.tank, f.temp, f.isGas && !f.isElectric ? "gas" : f.power].filter(Boolean).slice(0, 2);
  let md = (p.ownBrand ? "" : p.brand + " ") + (model || sn.replace(new RegExp("^" + p.brand.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&") + "\\s*", "i"), "")) + " " + ty.noun + (keyFacts.length ? ": " + keyFacts.join(", ") : "") + ". " +
    (quote ? "Ping us for the price. " : inr(p.price) + " + GST. ") + "Suits " + ty.audience.slice(0, 2).join(" and ") + ".";
  if (md.length > 158) md = md.slice(0, 155).replace(/\s\S*$/, "") + "…";

  return { dept, type: ty.noun, metaTitle: title, metaDescription: md, intro: p1.split(/(?<=\.)\s/)[0], paragraphs: [p1, p2, p3], faqs: faqs.slice(0, 4) };
}

// ---------- run ----------
const sel = selectProducts();
const out = {};
const issues = [];
for (const s of sel) {
  const c = buildCopy(s);
  const all = JSON.stringify(c);
  for (const re of BANNED) if (re.test(all)) issues.push(s.p.slug + " matches " + re);
  out[s.p.slug] = c;
}
// unique titles / descriptions
const seenT = {}, seenD = {};
for (const [slug, c] of Object.entries(out)) {
  if (seenT[c.metaTitle]) { const sfx = " " + (slug.split("-").slice(-2).join(" ").toUpperCase()); c.metaTitle = c.metaTitle.replace(" | Kitchen Pulse", sfx.slice(0, 14) + " | Kitchen Pulse"); }
  seenT[c.metaTitle] = (seenT[c.metaTitle] || 0) + 1;
  seenD[c.metaDescription] = (seenD[c.metaDescription] || 0) + 1;
}
const dupT = Object.values(seenT).filter((n) => n > 1).length, dupD = Object.values(seenD).filter((n) => n > 1).length;
const by = {};
for (const c of Object.values(out)) by[c.dept] = (by[c.dept] || 0) + 1;
console.log(JSON.stringify({ products: sel.length, byDepartment: by, duplicateTitles: dupT, duplicateDescriptions: dupD, issues }, null, 1));
if (!process.argv.includes("--check")) {
  for (const c of Object.values(out)) { c.paragraphs = c.paragraphs.map((x) => x.replace(/\s{2,}/g, " ").replace(/\s+([.,])/g, "$1")); c.intro = c.intro.replace(/\s{2,}/g, " ").replace(/\s+([.,])/g, "$1"); for (const f of c.faqs) f.q = f.q.replace(/\s{2,}/g, " "); for (const f of c.faqs) f.a = f.a.replace(/\s{2,}/g, " ").replace(/\s+([.,])/g, "$1"); c.metaTitle = c.metaTitle.replace(/\s{2,}/g, " "); c.metaDescription = c.metaDescription.replace(/\s{2,}/g, " "); }
  const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
  fs.writeFileSync(OUT, JSON.stringify(sorted, null, 1) + "\n");
  console.log("wrote", OUT.pathname);
}
