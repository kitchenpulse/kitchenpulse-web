import type { Guide } from "../types";

export const exhaustHvac: Guide = {
  slug: "commercial-kitchen-exhaust-hvac-guide-restaurants",
  title: "Commercial kitchen exhaust and HVAC guide for restaurants",
  metaTitle:
    "Commercial Kitchen Exhaust & HVAC Guide for Restaurants",
  h1: "Commercial kitchen exhaust and HVAC guide for restaurants: hoods, ducting, fresh air and fire safety",
  description:
    "How commercial kitchen exhaust and HVAC works in Indian restaurants: hood types, duct design, make-up air, cooling, grease control and fire safety, explained plainly.",
  excerpt:
    "Hoods, ducting, make-up air, comfort cooling and fire safety explained for restaurant owners, so you can ask your contractor the right questions.",
  category: "Kitchen HVAC",
  datePublished: "2026-12-02",
  dateModified: "2026-12-02",
  readMinutes: 9,
  intro: [
    "A commercial kitchen is a heat, steam and grease factory. If the ventilation is wrong, you feel it at once: a smoky pass, a kitchen that is too hot to work in, a dining room that smells of the line, and neighbours who complain. If it is right, nobody notices it, which is the point.",
    "This guide explains how a restaurant kitchen's exhaust and HVAC system works, in plain language, so that you can brief a designer properly and judge a quote. It covers hoods, ducting, fans, fresh (make-up) air, comfort cooling, grease management and fire safety, with India-specific points such as heat, humidity, shared buildings and mall landlords.",
  ],
  sections: [
    {
      heading: "How a kitchen ventilation system works",
      blocks: [
        {
          type: "p",
          text: "Think of the system as a loop with four jobs. A hood captures hot, greasy air above the cooking equipment. A duct carries that air out of the building. A fan provides the pull. And because the fan removes air from the room, the same volume has to come back in as make-up air, or the room goes under negative pressure and everything stops working properly.",
        },
        {
          type: "p",
          text: "Comfort cooling is a fifth job layered on top. A hood removes much of the heat from cooking, but not all of it. Radiant heat from ranges, ovens and fryers, plus staff, lighting and equipment motors, still warms the room. Good design treats exhaust, fresh air and cooling as one system rather than three separate purchases.",
        },
      ],
    },
    {
      heading: "Choosing the right hood",
      blocks: [
        {
          type: "p",
          text: "Hoods are classified by what they are designed to capture. Grease-laden hoods (often called Type I in international practice) sit over equipment that produces grease and smoke, such as ranges, fryers, griddles, charbroilers and tandoors. Condensate hoods (Type II) sit over steam-producing equipment such as dishwashers and some ovens, where there is heat and moisture but little grease.",
        },
        { type: "h3", text: "Wall-mounted canopy hoods" },
        {
          type: "p",
          text: "The most common choice, mounted against a wall above a cooking line. The wall helps capture because air is drawn from only three sides. Most restaurant kitchens use this type.",
        },
        { type: "h3", text: "Island hoods" },
        {
          type: "p",
          text: "Suspended over a free-standing cooking island. With no wall to assist, they usually need to be larger and to move more air than a wall canopy over the same equipment, and they are more sensitive to cross-drafts from doors and supply air.",
        },
        { type: "h3", text: "Other types" },
        {
          type: "p",
          text: "Low-profile hoods suit small spaces, and backshelf hoods suit low-height equipment. Some tandoors and solid-fuel appliances need special treatment because of their heat and smoke. Ask the designer to confirm what each appliance on your line needs rather than assuming one hood will cover everything.",
        },
        {
          type: "p",
          text: "Whatever the type, a hood should overhang the cooking equipment on the open sides, have grease filters that are easy to remove and clean, and include a grease collection point. Capture efficiency depends on the hood's size, its exhaust rate and how the room air moves around it, not only on the size of the fan.",
        },
      ],
    },
    {
      heading: "Sizing exhaust: why guesses fail",
      blocks: [
        {
          type: "p",
          text: "The amount of air a hood must move depends on its size, the type of cooking beneath it and the heat output of the appliances. A heavy cooking line with fryers, charbroilers and a tandoor needs far more airflow per metre of hood than a line of low-heat equipment. That is why a figure copied from another restaurant is a poor basis for your design.",
        },
        {
          type: "p",
          text: "A competent designer works from your equipment schedule: appliance types and sizes, fuel (LPG, PNG, electric, charcoal), expected simultaneous use at peak, and the hood layout. From this they calculate the required airflow, then check it against practical limits such as duct size, available shaft space and noise. Ask to see the calculation or at least the assumptions behind the airflow figure on your quote.",
        },
        {
          type: "note",
          text: "If the quote gives only a fan size and no mention of equipment, cooking load or hood dimensions, treat it as an unverified estimate.",
        },
      ],
    },
    {
      heading: "Ducting: route, material and access",
      blocks: [
        {
          type: "p",
          text: "The duct is where many problems hide, because most of it is behind ceilings and in shafts. Grease-laden exhaust ducting is normally built from welded stainless steel or similar material with liquid-tight joints, so that grease cannot leak at seams. Thin galvanised sheet with riveted joints, sometimes used to cut costs, is a recurring cause of leaks and fires in grease ducts.",
        },
        {
          type: "ul",
          items: [
            "Keep the route short and the bends few. Every bend adds resistance, and long horizontal runs allow grease to build up.",
            "Slope horizontal sections slightly toward a point where grease can be collected and drained safely.",
            "Provide access panels at regular intervals and at changes of direction so the duct can be inspected and cleaned.",
            "Maintain the clearances from combustible material that the applicable code or standard requires, and wrap or separate the duct where the design calls for it.",
            "Do not share a grease duct with unrelated ventilation, such as toilet exhaust, or allow it to pass through spaces where it cannot be reached.",
          ],
        },
        {
          type: "p",
          text: "In multi-storey buildings and malls, the duct route usually decides whether the kitchen can exist at all. Check the shaft capacity and the landlord's rules for exhaust discharge before the design is finalised. We cover that point in more detail in our [cloud kitchen setup checklist](/guides/cloud-kitchen-setup-india-checklist).",
        },
      ],
    },
    {
      heading: "Fans, discharge and neighbours",
      blocks: [
        {
          type: "p",
          text: "The exhaust fan can be inline in the duct or a centrifugal unit placed outdoors, usually on a roof or a service area. Fans for grease-laden air should be suitable for that duty, with the motor kept out of the air stream where possible, and with access for maintenance.",
        },
        {
          type: "p",
          text: "Where the air is discharged matters as much as how it is moved. A discharge close to a neighbour's window, an air intake or a street will cause complaints about smoke and smell. Raising the discharge point, adding filtration for odour control, and fitting sound attenuation on the fan can solve those problems. In dense Indian city centres, odour and noise are among the most common reasons for neighbour disputes, so plan for them upfront rather than after a complaint.",
        },
      ],
    },
    {
      heading: "Fresh air and make-up air",
      blocks: [
        {
          type: "p",
          text: "A kitchen that exhausts a large volume of air must take in about the same volume. If it does not, the room goes into negative pressure. The symptoms are familiar: doors that are hard to open or slam shut, gas flames that flicker or lean toward the hood, smoke that drifts out into the dining area and a hood that never seems to capture properly.",
        },
        {
          type: "p",
          text: "A common design approach is to supply most of the exhaust volume as dedicated make-up air, with the rest transferred from adjacent spaces, though the right split depends on the building and the layout. Make-up air should be introduced in a way that does not disturb the hood's capture, for example through low-velocity diffusers or a hood with an integral supply plenum, rather than blasting straight at the cooking line.",
        },
        {
          type: "p",
          text: "In hot, humid Indian cities, untreated outdoor air brings heat and moisture into the kitchen. Depending on the climate and the budget, make-up air can be filtered and lightly cooled, or the kitchen can rely on spot cooling at the line. It is a trade-off between running cost and staff comfort, and it should be a conscious decision, not an afterthought.",
        },
      ],
    },
    {
      heading: "Cooling the kitchen and the pass",
      blocks: [
        {
          type: "p",
          text: "Comfort cooling in a kitchen is not the same as cooling a shop. The heat load is high and concentrated near the line, and air movement must not disturb hood capture. Options range from ducted cooling with carefully placed diffusers to spot-cooling units and air curtains at openings. Many kitchens combine approaches: general ventilation for the room and targeted cooling for the cooks and the pass.",
        },
        {
          type: "p",
          text: "Cold air supply should be positioned to cool people without blowing across the hood face. Outdoor condensing units also need space with proper airflow, a service route and approval from the building. Our [kitchen HVAC and exhaust service](/services/kitchen-hvac) designs all of this alongside the equipment layout.",
        },
      ],
    },
    {
      heading: "Grease management and fire safety",
      blocks: [
        {
          type: "p",
          text: "Grease is the fuel in a kitchen fire. It collects on filters, hood interiors, duct walls and fans, and a flare-up at the cooking surface can pull flames into all of those. Good grease management is therefore a fire safety measure, not a housekeeping nicety.",
        },
        {
          type: "ul",
          items: [
            "Baffle-type grease filters in the hood that can be removed and washed regularly. They should be cleaned on a schedule that suits your cooking intensity, which for fry- and tandoor-heavy kitchens is more often than for a light menu.",
            "A fixed fire suppression system, commonly a wet-chemical system that discharges over the appliances and into the hood and duct, with automatic gas shut-off, where required by the applicable rules and the local fire authority.",
            "A manual pull station that staff can reach easily, and portable extinguishers of the correct type for cooking oil fires nearby.",
            "A scheduled duct and fan cleaning programme by a competent contractor, with a record of each clean.",
            "Gas safety: a solenoid or manual shut-off valve, leak detection near the line and regular checks of hoses and regulators.",
            "Staff training on what to do in a fire, including how to operate the suppression system and where to isolate gas and power.",
          ],
        },
        {
          type: "p",
          text: "Fire rules in India depend on the building type, the height and the local authority, and the National Building Code of India is the commonly referenced framework. Always confirm what your local fire department requires for your premises and keep any certificates safe, as landlords, insurers and aggregators may ask for them.",
        },
      ],
    },
    {
      heading: "Maintenance that keeps the system working",
      blocks: [
        {
          type: "p",
          text: "A well-designed system still fails if nobody maintains it. Build a simple routine: daily wipe-down of the hood interior and filter check, regular filter washing, periodic inspection of belts, bearings and motors on fans, and scheduled duct cleaning. Place fans, filters and panels where a technician can reach them without dismantling the kitchen.",
        },
        {
          type: "p",
          text: "When filters are clogged, airflow drops, capture fails and heat builds up. Many kitchens that report weak exhaust turn out to have blocked filters or a fan that has lost performance, rather than a design fault. Keep the commissioning report from handover so that later checks have a baseline to compare against.",
        },
      ],
    },
    {
      heading: "Questions to ask a ventilation contractor",
      blocks: [
        {
          type: "ol",
          items: [
            "What airflow have you calculated for each hood, and from which equipment schedule?",
            "What are the duct material, thickness and joint type, and where are the access panels?",
            "How much make-up air is provided, how is it introduced and is it treated?",
            "Where will the exhaust discharge, and have you checked it against neighbours and the landlord's rules?",
            "What fire suppression and gas shut-off arrangement is included, and who certifies it?",
            "Will you test and commission the system, balance the air, and give me the report at handover?",
            "Who will clean the ducts, and how often should it be done for my menu?",
          ],
        },
        {
          type: "p",
          text: "A contractor who can answer these clearly has probably built a kitchen before. One who cannot should make you cautious, however low the price.",
        },
      ],
    },
    {
      heading: "Working with Kitchen Pulse",
      blocks: [
        {
          type: "p",
          text: "Kitchen Pulse designs exhaust, fresh air and cooling together with the kitchen layout, and our own team installs and commissions the system on site in your city. HVAC is part of our [commercial kitchen fit-out](/services/commercial-kitchen-fit-out) and our [equipment supply](/services/commercial-kitchen-equipment), so duct routes, hood sizes and appliances are agreed in one place. For appliances that drive hood size, see our guides to [commercial gas ranges](/equipment/commercial-gas-range), [deep fryers](/equipment/commercial-deep-fryer), [tandoors](/equipment/commercial-tandoor) and [hood-type dishwashers](/equipment/hood-type-dishwasher).",
        },
        {
          type: "p",
          text: "We work across India, including [Mumbai](/locations/mumbai/kitchen-hvac), [Delhi](/locations/delhi/kitchen-hvac), [Bangalore](/locations/bangalore/kitchen-hvac), [Hyderabad](/locations/hyderabad/kitchen-hvac), [Pune](/locations/pune/kitchen-hvac) and [Chennai](/locations/chennai/kitchen-hvac). See [all locations](/locations).",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "What size exhaust hood does my restaurant kitchen need?",
      a: "It depends on the cooking equipment beneath it. A hood should overhang the appliances on open sides, and its airflow is calculated from the type of cooking, the appliance heat output and the hood style. A designer should work from your equipment schedule rather than a generic rule.",
    },
    {
      q: "Why is make-up air necessary?",
      a: "Whatever air the exhaust fan removes must be replaced. Without make-up air the kitchen goes under negative pressure, which makes doors hard to open, disturbs gas flames, pulls smoke into the dining area and reduces hood capture.",
    },
    {
      q: "What material should a kitchen exhaust duct be made from?",
      a: "Grease-laden ducts are normally built from welded stainless steel or similar material with liquid-tight joints, plus access panels for cleaning. The design should follow the applicable standard and the local fire authority's requirements.",
    },
    {
      q: "How often should hood filters and ducts be cleaned?",
      a: "It depends on how much you fry, grill or use a tandoor. Filters are usually washed frequently, in busy kitchens as often as daily, while duct cleaning is scheduled at intervals based on cooking intensity. Ask your contractor to recommend a schedule for your menu.",
    },
    {
      q: "Do I need a fire suppression system in a restaurant kitchen?",
      a: "Many commercial kitchens with grease-producing appliances use a fixed wet-chemical suppression system linked to a gas shut-off. Whether one is required for your premises depends on the building and your local fire authority, so confirm the rules for your location.",
    },
    {
      q: "Can Kitchen Pulse upgrade exhaust in a kitchen that is already trading?",
      a: "Often yes. We assess capture gaps, shaft capacity and heat complaints, then phase work around service hours where the site allows. Feasibility depends on access, the duct route and neighbour constraints.",
    },
  ],
  ctaHeading: "Planning kitchen exhaust or an HVAC upgrade?",
  ctaBody:
    "Share your city, cooking line and whether the kitchen is live. We will outline exhaust, fresh air and cooling as one system.",
  whatsappMessage: "Hi! I'd like a quote for kitchen exhaust and HVAC from Kitchen Pulse.",
  related: [
    { href: "/guides/cloud-kitchen-setup-india-checklist", label: "Cloud kitchen setup checklist" },
    { href: "/guides/commercial-kitchen-equipment-checklist-restaurant-qsr", label: "Commercial kitchen equipment checklist" },
    { href: "/guides/how-commercial-kitchen-fit-out-project-works", label: "How a fit-out project works" },
  ],
};
