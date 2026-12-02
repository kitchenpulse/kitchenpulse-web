import type { ExtraServiceSlug } from "./services";

/** Three things our team checks on site, written per city and service. */
export const CHECKS: Record<string, Record<ExtraServiceSlug, [string, string, string]>> = {
  mumbai: {
    "restaurant-construction": [
      "Goods-lift size and booking rules, since bulky equipment often has to go up in pieces on a fixed slot.",
      "Whether the building will allow a new exhaust shaft or rooftop discharge, or whether the hood must tie into an existing duct.",
      "Salt-laden monsoon air at the shell, which pushes us toward corrosion-resistant stainless and sealed cold-room panels.",
    ],
    "turnkey-contractor": [
      "Floor area against rent, so the line can be tightened before you sign rather than after.",
      "Power and gas availability in older suburban buildings, which often needs a load upgrade for a delivery kitchen.",
      "Dispatch route from the kitchen door, because a long carry to the street costs minutes on every order.",
    ],
    "retail-outlet-fit-out": [
      "The mall's approved-contractor and insurance requirements before any labour is mobilised.",
      "Night-only work windows that are common in Mumbai malls, and how many working days they leave.",
      "Frontage and signage rules for street units, which often differ between wards and building societies.",
    ],
    "lpg-gas-bank": [
      "Whether cylinders can be stored at ground level and still reach the cooking floor by a short, protected pipe run.",
      "Society or landlord consent for any cylinder storage and for pipework through shared walls or shafts.",
      "Where piped natural gas is already laid in the street, so we can quote it beside LPG.",
    ],
  },
  pune: {
    "restaurant-construction": [
      "Structure and floor loading in converted bungalows before a cold room or heavy range goes in.",
      "Parking and loading access on busy roads in Baner and Koregaon Park, which affects delivery timing.",
      "Whether weekend peak seating needs the kitchen to be sized one step above the weekday average.",
    ],
    "turnkey-contractor": [
      "Peak-hour load for colleges and offices around the site, which sets how many covers the line must turn.",
      "Shared-kitchen potential in Wakad, Baner and Kharadi where several delivery brands can use one floor.",
      "Staff access and amenities, because hiring for a Pune QSR or café depends on a workable back-of-house.",
    ],
    "retail-outlet-fit-out": [
      "Food-court landlord specifications for counter height, fascia and shared services.",
      "Whether a kiosk has water and drainage nearby or needs a self-contained arrangement.",
      "Office-park gate and security procedures for contractors, which affect daily start times.",
    ],
    "lpg-gas-bank": [
      "The canteen or kitchen's real burner count and hours, so the bank is not sized by guesswork.",
      "Delivery truck access and turning space for cylinder drops at campus and park sites.",
      "Separation between the cylinder store and any open flame, electrical room or parking.",
    ],
  },
  bangalore: {
    "restaurant-construction": [
      "Owner and neighbour conditions for conversions of independent houses, including noise and exhaust discharge.",
      "Roof access and structure for rooftop restaurants, covering both equipment lifts and exhaust fans.",
      "Natural ventilation that can be kept, since the milder climate allows lighter dining-room cooling than coastal cities.",
    ],
    "turnkey-contractor": [
      "Whether the floor can hold several brand stations without sharing a single cooking zone.",
      "Rider waiting area and dispatch flow, which shapes how crowded a Koramangala or HSR lane gets.",
      "Power capacity for a multi-brand kitchen, which commonly needs a sanction increase.",
    ],
    "retail-outlet-fit-out": [
      "Tech-park food-court rules on materials, working hours and security passes.",
      "Mall approval cycles, which set the earliest date work can start.",
      "Brand standards you want repeated at every outlet, so one drawing set can serve all of them.",
    ],
    "lpg-gas-bank": [
      "Whether the cylinder store can be outside the footprint of a tight commercial unit.",
      "Gas route through older construction, including how pipes pass through walls.",
      "Supplier delivery windows in dense neighbourhoods like Indiranagar and Jayanagar.",
    ],
  },
  delhi: {
    "restaurant-construction": [
      "Bar, lounge or banquet requirements that change the kitchen, power and exhaust scope from the start.",
      "Summer cooling load for the dining room, since Delhi heat puts pressure on both comfort and the kitchen.",
      "Access in older central buildings, where lanes, stairs and parking set how equipment can arrive.",
    ],
    "turnkey-contractor": [
      "Whether one specification can serve outlets in Delhi, Gurugram and Noida despite different local conditions.",
      "Delivery-hub pockets such as Okhla, where space and power come first and finishes second.",
      "Hotel and Aerocity kitchens, which run on a larger scale and need a separate prep and cold-chain plan.",
    ],
    "retail-outlet-fit-out": [
      "Mall approval and security processes in Delhi, Gurugram and Noida, which differ by operator.",
      "Heritage and market-street frontage rules in places such as Connaught Place and Hauz Khas Village.",
      "Winter and summer trading peaks that decide how tightly the fit-out must finish before a season starts.",
    ],
    "lpg-gas-bank": [
      "Combined load of tandoors, curry batteries and banquet burners that run together.",
      "Whether piped natural gas is laid at the address in Delhi, Gurugram or Noida.",
      "Cylinder delivery access in older lanes and mixed-use buildings.",
    ],
  },
  hyderabad: {
    "restaurant-construction": [
      "Large-vessel cooking and the floor drainage and gully traps needed for heavy washdown.",
      "Weekend and festival peaks, when biryani and dum orders multiply and the line has to hold.",
      "Dining-room cooling for hot dry summers, planned together with the kitchen's heat output.",
    ],
    "turnkey-contractor": [
      "Lunch-hour load around the IT parks, which sets the number of lines and holding units needed.",
      "Whether a cloud kitchen in Madhapur or Kondapur needs separate stations for biryani and other menus.",
      "Cold storage for marinated and prepared meat volumes common to Hyderabad menus.",
    ],
    "retail-outlet-fit-out": [
      "Tech-park food-court contractor rules, including hours and security clearances.",
      "Mall unit services handed over, since water and drainage points are not always where a counter needs them.",
      "Street-front units in Jubilee Hills and Banjara Hills with frontage and signage conditions.",
    ],
    "lpg-gas-bank": [
      "The number of large burners and tandoors running at the same time at peak.",
      "Space for a cylinder bank sized to long cooking hours and weekly delivery volume.",
      "Whether the address has piped natural gas as an alternative to LPG.",
    ],
  },
  chennai: {
    "restaurant-construction": [
      "Griddle, steam and deep-fry stations common to South Indian menus and how they share exhaust.",
      "Salt air at coastal sites, which affects stainless grade, fixings and electrical enclosures.",
      "Monsoon drainage and waterproofing around kitchens at ground level.",
    ],
    "turnkey-contractor": [
      "Throughput for tiffin and meals formats where service speed decides repeat business.",
      "Refrigeration capacity in a hot, humid city where cold rooms work harder than the rated figure.",
      "Delivery access around Velachery and Anna Nagar, where kitchens depend on quick dispatch.",
    ],
    "retail-outlet-fit-out": [
      "Humidity and its effect on finishes, signage and fittings in small units.",
      "Mall and IT-park landlord rules on materials and working hours.",
      "T. Nagar and Anna Nagar frontage conditions for street units.",
    ],
    "lpg-gas-bank": [
      "Corrosion protection for exposed pipework and valves in humid, salty air.",
      "A ventilated, shaded cylinder store, which matters in Chennai heat.",
      "Isolation valves staff can reach quickly, with clear marking.",
    ],
  },
  kolkata: {
    "restaurant-construction": [
      "Wall thickness and structure in heritage buildings before any new openings are cut.",
      "Owner and conservation conditions for older Park Street and Camac Street properties.",
      "Monsoon waterproofing and dampness at the ground floor and basement.",
    ],
    "turnkey-contractor": [
      "Whether fish, rice and snack menus need separate prep and cold storage zones.",
      "Existing power capacity in older commercial buildings, often a first constraint.",
      "Club and hotel kitchens with legacy layouts that must keep working during upgrades.",
    ],
    "retail-outlet-fit-out": [
      "Old-building services, including power, drainage and ventilation, before a counter is designed.",
      "Mall fit-out manuals in Salt Lake, Ballygunge and New Town.",
      "Humidity effects on display and finishes in small units.",
    ],
    "lpg-gas-bank": [
      "A safe, ventilated spot for cylinders in a building not designed for a commercial kitchen.",
      "Owner consent for pipework through shared walls and staircases.",
      "Ventilation at the cooking line so a gas leak cannot collect in a corner.",
    ],
  },
  ahmedabad: {
    "restaurant-construction": [
      "Fixed meal-hour peaks that need rice, dal and bread stations running in parallel.",
      "Separate preparation areas where a Jain or pure-vegetarian menu is promised.",
      "Hot, dry summer conditions that make dining-room cooling and kitchen exhaust equally important.",
    ],
    "turnkey-contractor": [
      "Snack and sweet formats that need quick-turn fryers and display, not just a standard line.",
      "Banquet and event kitchens that spike for weddings and festivals.",
      "Delivery access along SG Highway and Satellite for cloud kitchen dispatch.",
    ],
    "retail-outlet-fit-out": [
      "Display and counter design for sweets, snacks and desserts, where presentation sells the product.",
      "Mall rules on materials and working hours in Ahmedabad's larger complexes.",
      "CG Road and Satellite frontage conditions for street units.",
    ],
    "lpg-gas-bank": [
      "The number of burners and large vessels running together in thali and banquet kitchens.",
      "Whether the address has piped natural gas as an alternative to LPG.",
      "Space for a bank sized to festival and wedding-season volume.",
    ],
  },
  goa: {
    "restaurant-construction": [
      "Lead times for equipment and materials that travel to Goa, set against your opening date.",
      "Whether coastal-zone or panchayat conditions apply to the plot, which should be confirmed early.",
      "Seasonal staffing and trading peaks that decide how much the kitchen has to deliver at once.",
    ],
    "turnkey-contractor": [
      "Breakfast, banquet and dinner peaks in resorts, each needing its own prep arrangement.",
      "Open-air or semi-open dining where exhaust and cooling work differently from an enclosed room.",
      "Cold storage for seasonal volume and for deliveries that arrive in bulk.",
    ],
    "retail-outlet-fit-out": [
      "Salt air and humidity on fittings, signage and electricals.",
      "Seasonal trading, so the fit-out finishes before the busy months rather than during them.",
      "Heritage and street conditions in Panaji's older quarters.",
    ],
    "lpg-gas-bank": [
      "A ventilated open-air cylinder store that suits resort layouts.",
      "Corrosion-resistant pipework and fittings for salt air.",
      "Delivery access over longer distances to remote beach-belt and hillside sites.",
    ],
  },
};
