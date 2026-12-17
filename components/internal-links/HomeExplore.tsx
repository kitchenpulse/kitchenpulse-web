import Link from "next/link";
import PopularCities from "./PopularCities";

const playfair = { fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" } as const;
const card =
  "rounded-md border border-white/[0.12] bg-[#171614] p-5 no-underline transition-colors hover:border-orange-500/40";

const SERVICES = [
  {
    href: "/services/commercial-kitchen-fit-out",
    title: "Commercial kitchen fit-out",
    body: "Civil, services, equipment and handover by one team for restaurants, hotels and cloud kitchens.",
  },
  {
    href: "/services/commercial-kitchen-equipment",
    title: "Commercial kitchen equipment",
    body: "Cooking, cold, prep and warewash lines specified to your menu and layout.",
  },
  {
    href: "/services/kitchen-hvac",
    title: "Kitchen HVAC & exhaust",
    body: "Hoods, ducting, make-up air and comfort cooling designed with the line.",
  },
  {
    href: "/services/fnb-launch-consulting",
    title: "F&B launch consulting",
    body: "Concept, layout and site support, including help finding the ideal spot for your outlet.",
  },
];

const EQUIPMENT = [
  { href: "/equipment/cooking", label: "Cooking equipment" },
  { href: "/equipment/ovens", label: "Commercial ovens" },
  { href: "/equipment/refrigeration", label: "Refrigeration" },
  { href: "/equipment/holding", label: "Hot holding" },
  { href: "/equipment/prep", label: "Prep equipment" },
  { href: "/equipment/warewash", label: "Warewash" },
  { href: "/equipment/bakery", label: "Bakery equipment" },
  { href: "/equipment", label: "All equipment guides" },
];

export default function HomeExplore() {
  return (
    <div className="bg-[#0f0e0d] text-[#f2efe9]">
      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          Commercial kitchen vendor for fit-out, equipment and HVAC
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
          Kitchen Pulse is a commercial kitchen vendor and restaurant kitchen
          partner for restaurants, hotels, QSR chains and cloud kitchens across
          India. Our own team is on site for survey, supply, install and
          handover. Tell us what you need and we will send a quote.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {SERVICES.map((item) => (
            <Link key={item.href} href={item.href} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#b0aaa2]">{item.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-white/[0.10] bg-[#171614]">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
          <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
            Commercial kitchen equipment guides
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
            Ovens, tandoors, fryers, induction, hot holding, cold rooms and
            more. Each guide helps you brief us so we can quote the right line.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {EQUIPMENT.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-sm border border-white/20 px-4 py-2 text-sm text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PopularCities
        heading="Restaurant and commercial kitchen vendor in your city"
        body="Our own team is on site in each of these cities. Pick yours for local fit-out, equipment and HVAC detail."
      />
    </div>
  );
}
