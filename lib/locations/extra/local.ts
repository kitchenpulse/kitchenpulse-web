import type { FaqItem } from "../types";
import type { ExtraServiceSlug } from "./services";

export type LocalBlock = {
  /** Direct answer shown at the top of the page: who we are and what we do here. */
  intro: string;
  heading: string;
  body: string;
  faq: FaqItem;
};

const OWN_TEAM =
  "Our own team handles the survey, design, supply, installation, HVAC and handover on site";

export const LOCAL: Record<string, Record<ExtraServiceSlug, LocalBlock>> = {
  mumbai: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor working in Mumbai, from Bandra and Lower Parel to Andheri and Powai. ${OWN_TEAM}, so a restaurant goes from empty shell to trading outlet under one team. We plan around the compact shells and building access rules that define Mumbai sites.`,
      heading: "Building a restaurant inside Mumbai's constraints",
      body: "Many Mumbai restaurants sit in older buildings, podiums or mall levels where goods-lift access, working hours and society or landlord rules decide when materials can move. We confirm those limits at the survey, sequence noisy work for permitted hours and agree exhaust shafts, drains and gas routes with the building before anything is ordered. Coastal humidity also shapes the finishes, stainless and refrigeration we recommend.",
      faq: { q: "Can you build a restaurant in a Mumbai building with limited access hours?", a: "Yes. We confirm the building's working hours, lift access and approvals up front, then sequence deliveries and noisy work to match them. The programme we share after the survey reflects those limits." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey F&B contractor in Mumbai for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, giving you one team and one point of contact from first visit to opening day.`,
      heading: "Formats that dominate Mumbai, and how we plan them",
      body: "Mumbai rewards small footprints that work hard: delivery kitchens in Andheri, Powai and the western suburbs, café and QSR counters on busy high-streets, and hotel and banquet kitchens in business districts. Rent per square foot is high, so we plan the line to give the most output from the least floor, and make sure exhaust and drainage are workable before the lease clock is running.",
      faq: { q: "Do you build cloud kitchens in Mumbai's suburbs as well as South Mumbai?", a: "Yes. We build in the western and eastern suburbs, Navi Mumbai and Thane as well as South Mumbai. The site survey tells us what each building will support for exhaust, power and water." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out cafés, QSR counters, kiosks and food outlets in Mumbai malls and high-street units. ${OWN_TEAM}, and we build to your brand drawings and the landlord's fit-out rules.`,
      heading: "Mall and high-street fit-outs in Mumbai",
      body: "Mumbai malls and managed complexes usually give a fixed fit-out window, restricted material-movement hours and a landlord approval process for drawings. We read the fit-out manual first, stage equipment so it can go in as soon as finishes allow, and build the compact kitchen behind the counter to the services the unit actually has. High-street units add pavement and frontage coordination, which we plan for too.",
      faq: { q: "Can you work to a Mumbai mall's fit-out manual and timeline?", a: "Yes. We review the manual before quoting, prepare drawings for landlord approval where needed and programme the job to the fit-out window you have been given." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and commercial kitchen gas pipelines in Mumbai for restaurants, hotels and cloud kitchens. ${OWN_TEAM}, including leak detection and shut-off devices.`,
      heading: "Gas in Mumbai's dense buildings",
      body: "Many Mumbai kitchens are in multi-storey buildings where the cylinder store may be far from the cooking line, on a different level or in a shared service area. Pipe routes, the location of the gas bank and how deliveries reach it all depend on the building. We survey those routes, compare LPG with piped natural gas where it is available at your address, and design the system to your supplier's requirements.",
      faq: { q: "Can a gas bank be set up for a Mumbai kitchen on an upper floor?", a: "Often yes, but it depends on the building and the supplier's conditions. We survey the route from the cylinder store to the cooking line, confirm what the building allows and design the pipework and safety devices accordingly." },
    },
  },

  pune: {
    "restaurant-construction": {
      intro: `Kitchen Pulse builds restaurants in Pune as a turnkey contractor, from Baner, Koregaon Park and Kothrud to Hinjawadi and Kharadi. ${OWN_TEAM}, so you work with one team instead of separate civil, equipment and HVAC vendors.`,
      heading: "Pune restaurants: weekend crowds and IT-park lunches",
      body: "Pune restaurant demand is split between destination weekend dining in Koregaon Park, Baner and Kalyani Nagar and weekday lunch volume driven by the IT corridors. We size the kitchen for the peak your concept will really see, and design the dining room and kitchen together so service is smooth at both. Many Pune sites are in converted bungalows and low-rise commercial buildings, where we check structure, ventilation routes and access during the survey.",
      faq: { q: "Can you build in a converted bungalow or older Pune building?", a: "Yes. We survey the structure, existing services and possible exhaust routes first, and tell you what will need strengthening or rerouting before we commit to a scope." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Pune for cafés, QSRs, cloud kitchens and hotel kitchens. ${OWN_TEAM}, so each outlet is delivered by the same crew that walked the site.`,
      heading: "Pune's mix of cafés, QSRs and delivery brands",
      body: "Pune has a large café and bakery culture, a deep QSR layer near colleges and offices, and growing delivery-only brands in Wakad, Baner and Kharadi. We plan each format on its own terms: counters and display for cafés, speed-of-service lines for QSRs, throughput and dispatch for delivery kitchens. Hotel and banquet kitchens in the city and its hospitality belt get separate prep zones and bulk cold storage.",
      faq: { q: "Do you build both cafés and delivery kitchens in Pune?", a: "Yes. We build cafés, bakeries, QSRs, cloud kitchens and hotel kitchens in Pune, and the design starts from the menu and volumes of each format." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Pune malls, tech-park food courts and high-street shops. ${OWN_TEAM}, and builds to your brand drawings and the landlord's fit-out rules.`,
      heading: "Food courts, malls and high streets in Pune",
      body: "Pune outlet work ranges from food-court counters and kiosks in malls and office parks to street-front units on FC Road, Koregaon Park and Baner. Food-court and kiosk formats leave little space for a kitchen, so we plan the counter, equipment and ventilation as one compact system. Office-park and campus landlords often set strict hours for material movement, which we build into the programme.",
      faq: { q: "Can you fit out a kiosk or food-court counter in Pune?", a: "Yes. We build counters, kiosks and compact back-of-house setups, working within the landlord's rules for hours, materials and approvals." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Pune for restaurants, hotels, campus kitchens and cloud kitchens. ${OWN_TEAM}, with leak detection and shut-off built into the design.`,
      heading: "Gas systems for Pune's high-volume kitchens",
      body: "Campus, canteen and IT-park kitchens in Hinjawadi, Kharadi and Talawade run many burners for long hours, which makes a central gas bank worth planning properly. We start from the connected load, position the cylinder store for safe delivery access and design the pipework and regulators to suit it. Where piped natural gas is available at your address, we compare it with LPG for you.",
      faq: { q: "Is a gas bank worth it for a Pune canteen or campus kitchen?", a: "For kitchens that run several burners for long hours it usually is, because it gives continuous supply and one managed point for safety devices. We size it to your actual appliance list rather than a generic template." },
    },
  },

  bangalore: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Bengaluru (Bangalore), working across Koramangala, Indiranagar, HSR Layout, Whitefield and beyond. ${OWN_TEAM}, so one team takes your outlet from shell to opening.`,
      heading: "Bengaluru restaurants: cafés, brewpubs and converted houses",
      body: "Bengaluru's restaurant scene leans on cafés, brewpubs, rooftops and conversions of independent houses in Indiranagar, Koramangala and Jayanagar. Conversions bring structural and layout questions, and rooftop or upper-floor sites bring exhaust and access questions. We settle those at the survey, and take advantage of the city's milder climate when sizing dining-room cooling, while still sizing kitchen exhaust for the real cooking load.",
      faq: { q: "Can you build a restaurant on a rooftop or in a converted house in Bengaluru?", a: "Yes. We check structure, exhaust routes, drainage, access for equipment and the owner's conditions at the survey, and design the scope around what the building allows." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Bengaluru for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, giving you one team and one point of contact.`,
      heading: "Cloud kitchens, cafés and QSRs in Bengaluru",
      body: "Bengaluru is a strong delivery market, with cloud kitchens clustered around Koramangala, HSR Layout, Indiranagar, Whitefield and Marathahalli, alongside a thick café and QSR culture near offices and campuses. Cloud kitchens here are often multi-brand, so we plan shared prep, cold storage and exhaust that several menus can use without crowding each other.",
      faq: { q: "Can you build a multi-brand cloud kitchen in Bengaluru?", a: "Yes. We plan shared prep, cold storage and extract with separate cooking stations per brand, so each menu has room to work at peak delivery times." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail outlets in Bengaluru malls, tech parks and high streets. ${OWN_TEAM}, and builds to your brand drawings and the landlord's rules.`,
      heading: "Outlet fit-outs across Bengaluru's malls and tech parks",
      body: "Bengaluru brands often open across several catchments at once: mall counters, tech-park food courts, and street units on Church Street, Indiranagar's 100 Feet Road and in HSR Layout. We build a consistent specification so each outlet looks and runs the same, while adjusting services to what each unit provides. Landlord approvals and working-hour rules are built into the programme.",
      faq: { q: "Can you roll out the same outlet design across several Bengaluru locations?", a: "Yes. We build to one specification and adapt only what each unit's services require, so outlets stay consistent and handovers are repeatable." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and commercial kitchen gas pipelines in Bengaluru for restaurants, hotels and cloud kitchens. ${OWN_TEAM}, including leak detection and shut-off.`,
      heading: "Gas systems in Bengaluru kitchens",
      body: "Commercial kitchens in Bengaluru commonly run on LPG, and the practical questions are where a cylinder store can safely sit and how cylinders get delivered. In converted houses and tight commercial units the store may need to be outside or on a separate level from the cooking line. We survey the route, design the manifold and pipework to your supplier's conditions, and add leak detection and shut-off.",
      faq: { q: "Where can the gas bank go in a small Bengaluru kitchen?", a: "It depends on the site. We look for a ventilated location with delivery access and clearance from ignition sources, then route the pipework to the line. The survey will show the options." },
    },
  },

  delhi: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Delhi NCR, covering Delhi, Gurugram and Noida. ${OWN_TEAM}, so a restaurant, bar or banquet kitchen is delivered by one team.`,
      heading: "Delhi NCR: large formats, bars and strong seasons",
      body: "Delhi NCR restaurants tend to run larger than in many cities: banquet-capable rooms, bars and lounges, and big-format family restaurants in Delhi, Cyber Hub in Gurugram and Noida's sectors. Delhi's summers are very hot and winters cold, so cooling for the dining room and exhaust for the kitchen both need to be sized with care. Older central Delhi buildings add access and shaft constraints that we check at the survey.",
      faq: { q: "Do you build in Gurugram and Noida as well as Delhi?", a: "Yes. We work across the NCR, and our Gurugram and Noida pages carry the local detail for those cities." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Delhi NCR for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, and our team can serve outlets across Delhi, Gurugram and Noida.`,
      heading: "Delivery, QSR and hotel kitchens across the NCR",
      body: "NCR delivery kitchens cluster in pockets such as Okhla, Gurugram and Noida, QSRs follow offices, markets and metro corridors, and hotel kitchens in Aerocity and central Delhi run on a different scale. We choose the layout, exhaust and cold storage to match each format and the volume it will run.",
      faq: { q: "Can one team handle several outlets across Delhi, Gurugram and Noida?", a: "Yes. A single specification and team can deliver outlets across the NCR, with the site survey adjusting the scope to each building." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Delhi NCR malls, market streets and offices. ${OWN_TEAM}, and builds to your brand drawings and the landlord's fit-out rules.`,
      heading: "Mall, market and metro-side units in Delhi NCR",
      body: "The NCR has a very large mall ecosystem in Delhi, Gurugram and Noida as well as busy market streets such as Hauz Khas Village, Khan Market and Connaught Place. Malls come with approval cycles and fit-out windows, while market units are older buildings with their own frontage and services limits. We plan around both, and build compact kitchens behind the counter.",
      faq: { q: "Can you handle both mall units and older market units in Delhi?", a: "Yes. We read the landlord's manual for malls and survey older market units carefully for services, structure and access, then programme the job accordingly." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Delhi NCR for restaurants, hotels, banquets and cloud kitchens. ${OWN_TEAM}, including leak detection and shut-off.`,
      heading: "Gas for big-format NCR kitchens",
      body: "Banquet, hotel and large-format kitchens in the NCR run many burners and tandoors at once, so the gas bank and pipework are sized to the connected load rather than to the number of cylinders. Piped natural gas is available in parts of Delhi, Gurugram and Noida, and we compare it with LPG where it reaches your address. Any bulk storage is positioned for safe delivery access and designed to your supplier's conditions.",
      faq: { q: "Is piped natural gas an alternative to a gas bank in Delhi NCR?", a: "In some areas, yes. Availability depends on the exact address, so we check it at the survey and compare it with LPG for your load before you decide." },
    },
  },

  hyderabad: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Hyderabad, working across Banjara Hills, Jubilee Hills, Hitech City, Gachibowli and Secunderabad. ${OWN_TEAM}, so one team takes the restaurant from shell to opening.`,
      heading: "Hyderabad: dum, tandoor and high-volume dining",
      body: "Hyderabad dining is built on biryani, dum and tandoor, which means sustained high heat, heavy steam and large stock-pot cooking. We design exhaust, make-up air and floor drainage for that load, and pay attention to how the kitchen holds up through a long weekend service. Summers are hot and dry, so dining-room cooling is sized with that in mind.",
      faq: { q: "Can you design a kitchen for biryani and dum cooking in Hyderabad?", a: "Yes. We plan the layout, gas load, exhaust and drainage around large vessels and long cooking times, and specify equipment that suits that style of cooking." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Hyderabad for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, and we deliver outlets across Hitech City, Gachibowli, Madhapur and the older city.`,
      heading: "Hyderabad formats from IT-park QSRs to hotel kitchens",
      body: "Hyderabad's IT corridors around Hitech City, Gachibowli and the Financial District create heavy weekday lunch volume that suits QSRs and delivery kitchens, while Banjara Hills and Jubilee Hills favour destination restaurants and cafés. We design each format for its peak rather than its average, so lunch rushes and weekend dinners both flow.",
      faq: { q: "Can you build a high-volume QSR near Hyderabad's IT parks?", a: "Yes. We plan the line, cold storage and holding equipment for the lunch peak, and make sure exhaust and services are sized to match." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Hyderabad malls, tech-park food courts and high streets. ${OWN_TEAM}, and builds to your brand drawings and the landlord's rules.`,
      heading: "Outlets in Hyderabad's malls and tech parks",
      body: "Hyderabad brands open in malls, in office-park food courts and on busy roads in Jubilee Hills, Banjara Hills and Kukatpally. Food-court and kiosk units leave little room for a kitchen, so we plan the counter, equipment and ventilation as one compact system. Landlord approvals and working-hour rules are built into our programme.",
      faq: { q: "Can you build a compact food-court counter in Hyderabad?", a: "Yes. We build counters, kiosks and compact kitchens within the landlord's rules, with equipment and ventilation planned together." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Hyderabad for restaurants, hotels, canteens and cloud kitchens. ${OWN_TEAM}, with leak detection and shut-off built in.`,
      heading: "Gas for Hyderabad's high-heat kitchens",
      body: "Biryani, tandoor and large-batch cooking draw a lot of gas for long hours, so a properly sized bank and pipework make a real difference to reliability. We build the design from your appliance list, position the cylinder store for delivery access and safe distance, and add isolation and leak detection. Where piped natural gas is available at the address, we compare it with LPG.",
      faq: { q: "How is a gas bank sized for a Hyderabad biryani kitchen?", a: "We list every gas appliance, add the connected load and allow for how many run at once at peak. The manifold, regulators and pipe sizes follow from that, not from a standard template." },
    },
  },

  chennai: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Chennai, working across T. Nagar, Anna Nagar, Adyar, Velachery, OMR and ECR. ${OWN_TEAM}, so one team delivers the restaurant from shell to opening.`,
      heading: "Chennai restaurants in coastal heat and humidity",
      body: "Chennai is hot and humid for much of the year, and coastal sites on ECR add salt air. That affects stainless and finish choices, refrigeration performance and how the dining room and kitchen are cooled and ventilated. Chennai dining also includes many South Indian and multi-cuisine formats with specific needs, from dosa and griddle lines to steam and fry stations, which we plan around.",
      faq: { q: "How do you plan for Chennai's humidity and coastal air?", a: "We choose finishes and stainless suited to the environment, size refrigeration and ventilation for hot, humid conditions and design exhaust and make-up air so the kitchen does not become a heat trap." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Chennai for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, and we deliver outlets in the city, OMR and Porur.`,
      heading: "Chennai formats from tiffin QSRs to hotel kitchens",
      body: "Chennai has a strong tradition of quick-service tiffin and meals outlets, a growing café and bakery layer, large hotel kitchens, and delivery kitchens around Velachery, Anna Nagar and the OMR corridor. We plan each format for its throughput and its menu, and size refrigeration and extract for the climate.",
      faq: { q: "Do you build high-throughput tiffin and meals outlets in Chennai?", a: "Yes. We design the griddle, steam and holding lines, along with cold storage and exhaust, around the volume the outlet needs to serve at peak." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Chennai malls, IT-park food courts and high streets. ${OWN_TEAM}, and builds to your brand drawings and landlord rules.`,
      heading: "Chennai mall, IT-park and high-street outlets",
      body: "Chennai outlet fit-outs range from mall and food-court counters to high-street units in T. Nagar, Adyar and Anna Nagar, and OMR office-park counters. Humid conditions make ventilation and finish durability important even in small units. We build the counter and the compact kitchen behind it together, within the landlord's fit-out period.",
      faq: { q: "Can you complete a mall unit in Chennai inside the landlord's fit-out period?", a: "We programme the job around the period you have been given, stage equipment for quick installation and flag early if the scope and timeline need to be adjusted." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Chennai for restaurants, hotels, canteens and cloud kitchens. ${OWN_TEAM}, with leak detection and shut-off included.`,
      heading: "Gas systems in Chennai's humid, coastal conditions",
      body: "Humidity and coastal air affect the pipework, fittings and regulators of a gas system over time, so we choose materials and protection suited to Chennai conditions and plan the cylinder store to be ventilated and accessible for delivery. The system is sized from your appliance list and designed to your supplier's requirements.",
      faq: { q: "Does coastal air affect a gas installation in Chennai?", a: "It can, which is why we select suitable materials and protective finishes for exposed pipework and fittings, and recommend regular inspection as part of after-sales." },
    },
  },

  kolkata: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Kolkata, working across Park Street, Ballygunge, Salt Lake, New Town and Howrah. ${OWN_TEAM}, so one team takes the restaurant from shell to opening.`,
      heading: "Kolkata: heritage buildings and humid monsoons",
      body: "Many of Kolkata's best restaurant sites are in older and heritage buildings on Park Street, Camac Street and Ballygunge, with thick walls, limited shafts and tight access. New Town and Salt Lake offer newer shells. Heavy monsoon humidity affects refrigeration and extract everywhere. We check structure, routes for exhaust and drainage, and any landlord or conservation conditions during the survey.",
      faq: { q: "Can you build a restaurant in an older Kolkata building?", a: "Yes. We survey structure, services, shafts and access first, and design the scope around what the building and its owner allow." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Kolkata for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, giving you one team and one point of contact.`,
      heading: "Kolkata formats from cafés to club and hotel kitchens",
      body: "Kolkata has a deep café and bakery culture, long-established club and hotel kitchens, busy QSRs near colleges and offices, and growing delivery kitchens in Salt Lake, New Town and the south of the city. We design each for its menu, whether fish and rice counters, roll and snack lines or large banquet kitchens, and plan refrigeration and extract for humid weather.",
      faq: { q: "Do you build both small cafés and large club kitchens in Kolkata?", a: "Yes. Format and scale change the layout, cold storage and exhaust, and we plan each from the menu and volumes you expect." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Kolkata malls and high streets. ${OWN_TEAM}, and builds to your brand drawings and landlord rules.`,
      heading: "Fit-outs in Kolkata malls and older high streets",
      body: "Kolkata outlets split between modern malls in Salt Lake, Ballygunge and New Town and street units in older buildings on Park Street, Gariahat and elsewhere. Older units may have limited power, drainage or ventilation, so the survey checks and plans around them. In malls we build within the landlord's guidelines and fit-out period.",
      faq: { q: "What if the unit I've leased in Kolkata has limited power or drainage?", a: "We flag it at the survey and include the upgrades in the scope and budget, so you know what is needed before work starts." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Kolkata for restaurants, hotels, clubs and cloud kitchens. ${OWN_TEAM}, including leak detection and shut-off.`,
      heading: "Gas in Kolkata's older and mixed-use buildings",
      body: "Many Kolkata kitchens are in older buildings where the cylinder store, pipe routes and ventilation have to work with a layout that was not designed for a commercial kitchen. We survey carefully, choose a safe, ventilated location for the cylinders, and route and protect the pipework to your supplier's requirements.",
      faq: { q: "Can a gas bank be added to an older Kolkata building?", a: "Often yes, subject to the building, the owner's consent and your supplier's conditions. We survey the options and design to what is practical and safe." },
    },
  },

  ahmedabad: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Ahmedabad, working across SG Highway, Prahlad Nagar, Satellite, CG Road and Maninagar. ${OWN_TEAM}, so one team takes the restaurant from shell to opening.`,
      heading: "Ahmedabad: vegetarian menus and family dining",
      body: "Ahmedabad dining is strongly vegetarian, with large family restaurants and thali formats that serve high volumes at fixed hours, and many menus that cater to Jain requirements. Gujarat is a dry state, so restaurants here are planned without a bar. We design for the long lunch and dinner peaks, and for hot, dry summers.",
      faq: { q: "Can you design a kitchen for a high-volume thali restaurant in Ahmedabad?", a: "Yes. We plan rice, dal, vegetable and bread stations, cold and dry storage, and exhaust around the volume you serve at peak, and keep service flow in mind for fixed meal hours." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Ahmedabad for cloud kitchens, QSRs, cafés and hotel kitchens. ${OWN_TEAM}, giving you one team and one point of contact.`,
      heading: "Ahmedabad formats from snacks and cafés to hotels",
      body: "Ahmedabad has a lively snack and street-food-led QSR culture, a growing café scene along SG Highway and in Satellite, a delivery layer, and hotel and banquet kitchens for large events. We design each around its menu, and where menus are vegetarian or Jain we can plan separate prep zones and equipment.",
      faq: { q: "Can you plan separate prep zones for Jain or pure-vegetarian menus in Ahmedabad?", a: "Yes. We can plan separate prep, cooking and storage zones and dedicated equipment so the layout supports that requirement from day one." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, QSR and food-retail units in Ahmedabad malls and high streets. ${OWN_TEAM}, and builds to your brand drawings and landlord rules.`,
      heading: "Ahmedabad malls, SG Highway and CG Road units",
      body: "Ahmedabad outlet work runs from mall counters and food courts to street units on CG Road, SG Highway and in Satellite. Many are sweet, snack, dessert and café formats that depend on strong display and counter design, with compact kitchens behind. We build the counter and kitchen together, to your brand drawings and within the landlord's period.",
      faq: { q: "Can you fit out a sweets or dessert counter with a kitchen behind it in Ahmedabad?", a: "Yes. Display, counter and back-of-house kitchen are planned together so the right services and ventilation are in place for the equipment." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Ahmedabad for restaurants, hotels, banquets and cloud kitchens. ${OWN_TEAM}, with leak detection and shut-off built in.`,
      heading: "Gas for Ahmedabad's high-volume kitchens",
      body: "Thali restaurants, banquet kitchens and sweet and snack makers in Ahmedabad often use many burners and large cooking vessels for long hours, so a properly sized gas bank and pipework matter for reliability. Piped natural gas is available in parts of the city, so we check it at your address and compare it with LPG. The system is designed to your supplier's requirements.",
      faq: { q: "Is piped natural gas available for commercial kitchens in Ahmedabad?", a: "In parts of the city it is. Availability depends on the specific address, so we check it at the survey and compare it with LPG for your load." },
    },
  },

  goa: {
    "restaurant-construction": {
      intro: `Kitchen Pulse is a turnkey restaurant construction contractor in Goa, working across Panaji, the North Goa coastal belt, Mapusa, Margao and Vasco. ${OWN_TEAM}, so one team takes the restaurant from shell to opening.`,
      heading: "Goa: seasons, salt air and coastal sites",
      body: "Goa runs on a tourist season, so the programme has to finish before the busy months, and shacks, beach cafés and resort restaurants face salt air and humidity all year. Sites near the coast can carry additional restrictions on what may be built, so we help you confirm the position early. Equipment and materials are delivered to Goa from elsewhere, and we plan lead times so the build is not held up.",
      faq: { q: "Can you finish a Goa restaurant before the tourist season?", a: "We plan the programme backwards from your opening date, order long-lead equipment early and flag any risks to the timeline at the survey, so you can decide with the facts in front of you." },
    },
    "turnkey-contractor": {
      intro: `Kitchen Pulse is a turnkey contractor in Goa for cafés, QSRs, resort and hotel kitchens and cloud kitchens. ${OWN_TEAM}, giving you one team and one point of contact.`,
      heading: "Goa's hospitality formats",
      body: "Goa mixes beach cafés and restaurants, resort and hotel kitchens with breakfast and banquet peaks, bars and lounges, and a growing delivery layer around Panaji and Mapusa. These formats peak at different hours and seasons, so we plan kitchens that handle the busiest weeks as well as the quiet months. Salt air and humidity guide our choices of stainless, refrigeration and ventilation.",
      faq: { q: "Do you build resort and hotel kitchens in Goa?", a: "Yes. We plan resort and hotel kitchens with separate prep zones, bulk cold storage and exhaust sized for breakfast, banquet and dinner peaks." },
    },
    "retail-outlet-fit-out": {
      intro: `Kitchen Pulse fits out café, bakery, QSR and food-retail units in Goa, from Panaji high streets to North Goa coastal units and malls. ${OWN_TEAM}, and builds to your brand drawings.`,
      heading: "Café and outlet fit-outs in Goa",
      body: "Goa outlets range from compact cafés and bakeries in Panaji and Margao to beach-belt units in the north, where salt air, humidity and a season-led trading pattern shape the specification. We choose durable finishes and fittings, plan ventilation properly even for small units, and programme the work to finish ahead of your opening date.",
      faq: { q: "Which finishes work best for outlets near the coast in Goa?", a: "Materials that tolerate salt air and humidity, such as corrosion-resistant stainless and suitably protected fittings. We recommend specific choices after the site survey." },
    },
    "lpg-gas-bank": {
      intro: `Kitchen Pulse designs and installs LPG gas banks and kitchen gas pipelines in Goa for restaurants, resorts, hotels and cloud kitchens. ${OWN_TEAM}, with leak detection and shut-off built in.`,
      heading: "Gas systems for Goa's resorts and beach-belt kitchens",
      body: "Resorts, hotels and beach restaurants in Goa often run on LPG, with cylinders delivered over longer distances and stored in open, ventilated areas. Salt air is hard on exposed pipework and fittings, so we choose suitable materials and protection, position the cylinder store for delivery and safety, and design to your supplier's conditions.",
      faq: { q: "Can you install a gas bank for a Goa resort kitchen?", a: "Yes. We survey the cylinder store location and pipe routes, design the manifold and pipework to the load and your supplier's conditions, and include leak detection and shut-off." },
    },
  },
};
