import type { FaqItem, NamedNote } from "../types";

/**
 * Specialist service pages that sit beside the three core city services.
 * Each one is generated per city from the shared structure here plus the
 * hand-written city facts (cities.ts) and city×service blocks (local.ts).
 */
export const EXTRA_SERVICE_SLUGS = [
  "restaurant-construction",
  "turnkey-contractor",
  "retail-outlet-fit-out",
  "lpg-gas-bank",
] as const;

export type ExtraServiceSlug = (typeof EXTRA_SERVICE_SLUGS)[number];

export type ExtraServiceDef = {
  label: string;
  shortLabel: string;
  schemaName: string;
  serviceType: string;
  /** Closest national service page, linked from the city page. */
  nationalPath: string;
  nationalLabel: string;
  titleFor: (city: string) => string;
  metaFor: (city: string, areas: string) => string;
  h1For: (city: string) => string;
  scopeHeading: (city: string) => string;
  scope: (city: string) => NamedNote[];
  processHeading: (city: string) => string;
  process: (city: string) => NamedNote[];
  snapshots: (city: string) => NamedNote[];
  faqs: (city: string) => FaqItem[];
  ctaHeading: (city: string) => string;
  ctaBody: (city: string) => string;
  whatsappTopic: string;
};

export const EXTRA_SERVICES: Record<ExtraServiceSlug, ExtraServiceDef> = {
  "restaurant-construction": {
    label: "Restaurant construction",
    shortLabel: "Restaurant construction",
    schemaName: "Turnkey Restaurant Construction",
    serviceType: "Restaurant construction contractor",
    nationalPath: "/services/commercial-kitchen-fit-out",
    nationalLabel: "commercial kitchen fit-out across India",
    titleFor: (c) => `Restaurant Construction & Turnkey Restaurant Contractor in ${c}`,
    metaFor: (c, a) =>
      `Turnkey restaurant construction in ${c}: civil and interiors coordination, kitchen build-out, equipment, HVAC and handover by our own on-site team. ${a}. Get a quote.`,
    h1For: (c) => `Restaurant construction and turnkey restaurant contractor in ${c}`,
    scopeHeading: (c) => `What a turnkey restaurant build in ${c} covers`,
    scope: (c) => [
      { title: "Civil, flooring and wet areas", body: `Partitions, floor finishes, falls to drains and waterproofing in the kitchen, dish area and toilets, built to suit your ${c} shell.` },
      { title: "Kitchen build-out", body: "Cooking line, cold chain, prep and warewash laid out around your menu and staff movement, then installed and levelled on site." },
      { title: "Services: plumbing, power, gas", body: "Water, drainage and grease handling, electrical load planning and gas routes agreed with the layout before anything is ordered." },
      { title: "HVAC, exhaust and make-up air", body: "Hoods, ducting, make-up air and dining-room cooling designed together so the kitchen stays workable and the dining room stays comfortable." },
      { title: "Dining-room interiors coordination", body: "We coordinate counters, seating zones and finishes with the kitchen programme so the whole outlet reaches handover together." },
      { title: "Handover and after-sales", body: "Commissioning, staff walk-through of the equipment, a snag list closed out on site, and support after you open." },
    ],
    processHeading: (c) => `How we run a restaurant project in ${c}`,
    process: (c) => [
      { title: "Site survey and brief", body: `Our team visits the ${c} site, measures it, checks utilities, access and shafts, and listens to your menu, seating and service plan.` },
      { title: "Layout and design sign-off", body: "A workflow-led kitchen and dining plan, with equipment, drains, gas, power and exhaust shown on one set of drawings you approve before work starts." },
      { title: "Supply and build", body: "Equipment is specified and supplied by us, and civil, services and HVAC are sequenced by our site team so trades do not wait on each other." },
      { title: "Commissioning and handover", body: "Every system is tested, the crew is walked through operation and cleaning, and the outlet is handed over ready for trial service." },
    ],
    snapshots: (c) => [
      { title: "One contractor", body: `Survey, design, build, supply and HVAC under one team in ${c}.` },
      { title: "Own team on site", body: "Our crew is on the floor, not a remote drawing passed to a third party." },
      { title: "Kitchen-first design", body: "The line is planned around your menu before interiors are finalised." },
    ],
    faqs: (c) => [
      { q: `What does a turnkey restaurant contractor in ${c} actually do?`, a: `A turnkey contractor takes the project from empty shell to a trading outlet. For ${c} restaurants that means survey and design, civil and finishes, plumbing and power, kitchen equipment, exhaust and HVAC, commissioning and handover, managed by one team so you deal with one point of contact.` },
      { q: `How much does it cost to build a restaurant in ${c}?`, a: `Cost depends on the size and condition of the shell, the menu and equipment, the HVAC load and the finish level of the dining room. Share your area, format and target opening date and we will prepare a quote after the site survey. Our coordinated approach and bulk purchasing typically deliver 25–30% savings.` },
      { q: `Can you design the kitchen before we finalise the dining-room interiors?`, a: `Yes, and we recommend it. The kitchen drives drainage, gas, power and exhaust routes, so settling it first avoids rework in the dining room later.` },
      { q: `Do you handle licences and approvals for a new restaurant in ${c}?`, a: `We help you understand and assemble the documents your opening needs, such as the building, fire-safety and food-licence paperwork, and we design the kitchen so it can meet those requirements. The exact list depends on your site and local authority, so we confirm it with you early.` },
      { q: `How long does it take to build a restaurant in ${c}?`, a: `Timelines depend on the condition of the shell, how much civil and HVAC work is needed and equipment lead times. After the site survey we give you a programme with milestones, so you know the dates for design sign-off, installation and handover.` },
    ],
    ctaHeading: (c) => `Planning a restaurant in ${c}?`,
    ctaBody: (c) => `Tell us the area, format and target opening date. Our team will survey the ${c} site and send you a quote.`,
    whatsappTopic: "restaurant construction",
  },

  "turnkey-contractor": {
    label: "Turnkey F&B contractor",
    shortLabel: "Turnkey contractor",
    schemaName: "Turnkey F&B Project Contractor",
    serviceType: "Turnkey food and beverage project contractor",
    nationalPath: "/services/fnb-launch-consulting",
    nationalLabel: "F&B launch consulting across India",
    titleFor: (c) => `Turnkey Contractor in ${c} for Cloud Kitchens, QSRs, Cafés & Hotels`,
    metaFor: (c, a) =>
      `Turnkey F&B contractor in ${c} for cloud kitchens, QSRs, cafés and hotel kitchens: design, supply, installation, HVAC and handover by one on-site team. ${a}. Get a quote.`,
    h1For: (c) => `Turnkey contractor in ${c} for cloud kitchens, QSRs, cafés and hotels`,
    scopeHeading: (c) => `Formats we build turnkey in ${c}`,
    scope: (c) => [
      { title: "Cloud and delivery kitchens", body: `Compact, throughput-led kitchens for delivery brands in ${c}: tight cooking lines, strong extract and a layout that keeps order-to-dispatch short.` },
      { title: "QSRs and quick-service counters", body: "Repeatable, speed-of-service layouts with the cooking, cold and holding equipment placed so peak hours do not bottleneck." },
      { title: "Cafés and bakeries", body: "Front-of-house counters and back-of-house prep planned together, with the power, water and ventilation small formats often run short of." },
      { title: "Hotel, banquet and institutional kitchens", body: "Higher-volume kitchens with separate prep zones, bulk cold storage and exhaust sized for long service windows." },
      { title: "Multi-outlet rollouts", body: "A single specification and procurement plan repeated across outlets, with the same crew standards on each site." },
      { title: "Utilities and approvals coordination", body: "Power, water, gas and ventilation requirements listed early, with the paperwork your opening needs assembled alongside the build." },
    ],
    processHeading: (c) => `One team from survey to handover in ${c}`,
    process: (c) => [
      { title: "Brief and feasibility", body: `We review your concept, menu and target site in ${c}, and flag what the building can and cannot support before you commit.` },
      { title: "Design and budget", body: "Kitchen layout, services and HVAC are drawn together with a costed scope, so there are no surprises mid-build." },
      { title: "Procurement and installation", body: "We supply the equipment and run the install with our own crew, coordinating civil, electrical, plumbing and gas on site." },
      { title: "Handover and rollout support", body: "Commissioning, training for your kitchen team and after-sales support. For multi-outlet brands, the same specification can be repeated site after site." },
    ],
    snapshots: (c) => [
      { title: "Every format", body: `Cloud kitchens, QSRs, cafés and hotel kitchens in ${c}.` },
      { title: "Single point of contact", body: "Design, supply, installation, HVAC and handover from one team." },
      { title: "Repeatable for brands", body: "A tested specification that can be rolled out across outlets." },
    ],
    faqs: (c) => [
      { q: `What is a turnkey contractor for a cloud kitchen or QSR in ${c}?`, a: `A turnkey contractor delivers the whole outlet: survey, design, civil, kitchen equipment, services, HVAC and handover. You hand over the keys to an empty unit and receive a kitchen ready to trade, instead of coordinating separate civil, equipment and HVAC vendors.` },
      { q: `Can you set up several outlets in ${c} or across cities?`, a: `Yes. Kitchen Pulse works pan-India, so a brand can use one specification and one team for outlets in ${c} and other cities, with our own people on site at each location.` },
      { q: `Do you also help with launch planning, not only construction?`, a: `Yes. We can support concept and menu planning, location support and launch consulting alongside the build, so the kitchen is designed for the menu and volumes you actually plan to run. We help you find the ideal spot for your outlet as well.` },
      { q: `What is the difference between a turnkey contractor and hiring separate vendors in ${c}?`, a: `With separate vendors you coordinate civil, equipment, HVAC and gas yourself, and delays or clashes between them land on you. With a turnkey contractor one team is accountable for the whole programme and the whole handover.` },
      { q: `Can you work with our brand design and menu in ${c}?`, a: `Yes. We start from your menu, volumes and brand standards, and design the kitchen and services around them. If your brand already has a layout, we adapt it to the ${c} site.` },
    ],
    ctaHeading: (c) => `Opening a kitchen or outlet in ${c}?`,
    ctaBody: (c) => `Share the format, area and timeline. We will survey the ${c} site and send a turnkey quote.`,
    whatsappTopic: "a turnkey kitchen project",
  },

  "retail-outlet-fit-out": {
    label: "Retail and F&B outlet fit-out",
    shortLabel: "Outlet fit-out",
    schemaName: "Retail and F&B Outlet Fit-Out",
    serviceType: "Retail and food and beverage outlet fit-out contractor",
    nationalPath: "/services/commercial-kitchen-fit-out",
    nationalLabel: "commercial kitchen fit-out across India",
    titleFor: (c) => `Retail & F&B Outlet Fit-Out Contractor in ${c}`,
    metaFor: (c, a) =>
      `Fit-out for cafés, QSR counters, kiosks and retail food outlets in ${c}, including mall and high-street units. Own on-site team for design, equipment and handover. ${a}. Get a quote.`,
    h1For: (c) => `Retail and F&B outlet fit-out contractor in ${c}`,
    scopeHeading: (c) => `Outlet fit-out scope in ${c}`,
    scope: (c) => [
      { title: "Mall and high-street units", body: `Fit-out for ${c} units that come with landlord design rules, approved-vendor lists and fixed fit-out windows.` },
      { title: "Counters, kiosks and display", body: "Service counters, display and storage fabricated and fitted to the brand drawings, with the equipment inside built to match." },
      { title: "Compact kitchens behind the counter", body: "Small back-of-house kitchens designed to carry power, water, drainage and ventilation that retail shells rarely provide by default." },
      { title: "Storefront and signage coordination", body: "We coordinate with your brand team on storefront, signage and lighting so the unit opens on the landlord's date." },
      { title: "Out-of-hours execution", body: "Where the landlord restricts daytime work, we run noisy and dusty tasks at permitted hours and clean down before trading starts." },
      { title: "Approvals and drawings support", body: "Layout, services and finish drawings prepared to the format the landlord or mall management expects, with revisions turned around quickly." },
    ],
    processHeading: (c) => `How an outlet fit-out runs in ${c}`,
    process: (c) => [
      { title: "Read the landlord's brief", body: `We review the ${c} landlord or mall fit-out manual, the permitted working hours and the services handed over with the unit.` },
      { title: "Drawings and approvals", body: "Layout and services drawings are prepared to your brand standards and submitted for landlord approval where needed." },
      { title: "Fit-out inside the window", body: "Our crew sequences the work to the fit-out period, with equipment staged so installation is quick once finishes are done." },
      { title: "Snag, handover and opening support", body: "A joint walk-through, snags closed out on site, and support through the first weeks of trading." },
    ],
    snapshots: (c) => [
      { title: "Brand-spec fit-out", body: `Built to your drawings and landlord rules in ${c}.` },
      { title: "Kitchen included", body: "Counter and back-of-house kitchen delivered by the same crew." },
      { title: "Timed to the window", body: "Programmed around mall and landlord handover dates." },
    ],
    faqs: (c) => [
      { q: `Do you fit out units inside malls in ${c}?`, a: `Yes. We work to the landlord's fit-out guidelines, including working hours, material movement and safety requirements, and sequence the job to the fit-out window you have been given.` },
      { q: `Can you build both the counter and the kitchen behind it?`, a: `Yes. The front counter, display and the compact kitchen behind it are planned together, so the power, water, drainage and ventilation are in place where the equipment needs them.` },
      { q: `Do you work from our brand drawings?`, a: `Yes. If you already have a design agency or brand fit-out standard, we build to it and adapt the kitchen services around it. If you do not, we can prepare the layout ourselves.` },
      { q: `How quickly can an outlet in ${c} be ready for opening?`, a: `It depends on the size of the unit, the finishes and the landlord's fit-out period. We programme backwards from your opening date, stage the equipment early and tell you at the survey if the plan and the date do not match.` },
      { q: `Do you supply the equipment for the outlet as well as the fit-out?`, a: `Yes. We supply and install the kitchen and counter equipment, so the fit-out and the equipment arrive on one programme and are signed off together.` },
    ],
    ctaHeading: (c) => `Fitting out an outlet in ${c}?`,
    ctaBody: (c) => `Send us the unit details or the landlord manual. We will review it and send you a quote for the ${c} fit-out.`,
    whatsappTopic: "outlet fit-out",
  },

  "lpg-gas-bank": {
    label: "LPG gas bank and gas pipeline",
    shortLabel: "LPG gas bank",
    schemaName: "LPG Gas Bank and Commercial Kitchen Gas Pipeline Installation",
    serviceType: "LPG gas bank and gas pipeline installation",
    nationalPath: "/services/commercial-kitchen-fit-out",
    nationalLabel: "commercial kitchen fit-out across India",
    titleFor: (c) => `LPG Gas Bank & Gas Pipeline Installation for Commercial Kitchens in ${c}`,
    metaFor: (c, a) =>
      `LPG gas bank design and gas pipeline installation for restaurants, hotels and cloud kitchens in ${c}: manifold, regulators, pipework, leak detection and commissioning. ${a}. Get a quote.`,
    h1For: (c) => `LPG gas bank and gas pipeline installation in ${c}`,
    scopeHeading: (c) => `What a commercial kitchen gas system in ${c} includes`,
    scope: (c) => [
      { title: "Gas bank and cylinder store", body: `A cylinder bank or storage point positioned for safe delivery access and distance from ignition sources, planned for your ${c} site.` },
      { title: "Manifold and regulators", body: "Manifold, regulators and valves sized to the connected load of your cooking line, with isolation points where staff can reach them." },
      { title: "Pipework to the cooking line", body: "Pipe routes from the gas bank to each appliance, supported, protected and clearly marked, then pressure-tested before use." },
      { title: "Leak detection and shut-off", body: "Gas leak detection with an automatic shut-off, and where the kitchen layout calls for it, interlocking with the exhaust system." },
      { title: "Natural gas or LPG comparison", body: "Where piped natural gas is available at your site we compare it with LPG so you choose with the facts in front of you." },
      { title: "Documentation and commissioning", body: "Testing, commissioning and the handover paperwork for you, your supplier and the relevant authorities." },
    ],
    processHeading: (c) => `How we install a gas system in ${c}`,
    process: (c) => [
      { title: "Load calculation on site", body: `We list the gas appliances in your ${c} kitchen, add up the connected load and survey where a gas bank can safely sit.` },
      { title: "System design", body: "Manifold, regulator and pipework are designed around the layout and the supplier's requirements, and shown on the kitchen drawings." },
      { title: "Installation and testing", body: "Our crew installs the pipework and safety devices, then pressure-tests and checks every joint before gas is connected." },
      { title: "Commissioning and training", body: "The system is commissioned and your kitchen team is shown the shut-offs, daily checks and what to do if a leak alarm sounds." },
    ],
    snapshots: (c) => [
      { title: "Designed to the load", body: `Sized to the real appliance list of your ${c} kitchen.` },
      { title: "Safety devices built in", body: "Leak detection and shut-off are part of the design, not an add-on." },
      { title: "Part of the full kitchen", body: "Gas, exhaust and equipment planned together, not in isolation." },
    ],
    faqs: (c) => [
      { q: `What is an LPG gas bank in a commercial kitchen?`, a: `A gas bank is a group of LPG cylinders connected through a manifold to a single supply line, so the kitchen has continuous gas without staff swapping individual cylinders at the stove. It is common in restaurants, hotels and cloud kitchens in ${c} that run several burners for long hours.` },
      { q: `Do I need permission or approvals for a gas bank in ${c}?`, a: `Requirements depend on the quantity of LPG stored, the building and the local authority. Your LPG supplier and the relevant safety authority set the rules for your site. We design to those requirements and help you assemble the documentation, and we recommend confirming the supplier's conditions early in the project.` },
      { q: `Can you add or move gas lines in a kitchen that is already trading in ${c}?`, a: `Often yes. We plan the work in phases, isolate sections of pipework and test each one before it goes live, so disruption to service is kept as short as possible.` },
      { q: `Is a gas leak detection system part of the installation in ${c}?`, a: `Yes. We include gas leak detection with an automatic shut-off, and where the layout calls for it we link it with the exhaust system. We also show your team the shut-offs and daily checks at handover.` },
      { q: `How is the gas pipework tested before use in ${c}?`, a: `Before gas is connected we pressure-test the pipework and check each joint, and we record the results for your handover file. After commissioning, we recommend periodic inspection, which our after-sales team can arrange.` },
    ],
    ctaHeading: (c) => `Need a gas system for your ${c} kitchen?`,
    ctaBody: (c) => `Send us the appliance list or the layout. We will survey the ${c} site and quote the gas bank and pipework.`,
    whatsappTopic: "an LPG gas bank and gas pipeline",
  },
};
