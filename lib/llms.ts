import { GUIDES, guidePath } from "@/lib/guides";
import { CITIES } from "@/lib/locations";
import { REGISTERED_OFFICE_ADDRESS, SERVICE_LABELS, SITE, cityPath, cityServicePath } from "@/lib/locations/constants";
import { EXTRA_CITY_FACTS } from "@/lib/locations/extra/cities";
import { EXTRA_SERVICES, EXTRA_SERVICE_SLUGS, extraServicePath } from "@/lib/locations/extra";
import { SERVICE_SLUGS } from "@/lib/locations/types";
import { SHOP_DEPARTMENTS, departmentCount } from "@/lib/shop/storefront";
import { STORE_PRODUCT_COUNT_LABEL } from "@/lib/shop/config";

const url = (p: string) => `${SITE}${p}`;

const SUMMARY =
  "Kitchen Pulse (Kitchen Pulse LLP) is a consulting and build partner for commercial and cloud kitchens across India: kitchen design and layout, turnkey fit-outs and build-outs, commercial kitchen equipment supply (including The Pulse Pantry online store), kitchen HVAC and exhaust, and help for F&B brands to find the ideal spot for their outlet. Our own teams handle site survey, design, equipment supply, installation, kitchen HVAC and exhaust, and handover on site, so restaurants, cloud kitchens, QSRs, cafés and hotels deal with one contractor instead of several vendors. Quotes start with a site survey.";

export function buildLlmsTxt(): string {
  const lines: string[] = [];
  lines.push("# Kitchen Pulse", "", `> ${SUMMARY}`, "");

  lines.push(
    "## About",
    "",
    "- Business: commercial kitchen fit-out, restaurant construction, turnkey F&B contractor, commercial kitchen equipment supply, kitchen HVAC and exhaust, LPG gas bank and gas pipeline installation, F&B launch consulting.",
    "- Coverage: pan-India. City pages exist for Mumbai, Pune, Bengaluru, Delhi NCR, Hyderabad, Chennai, Kolkata, Ahmedabad and Goa, among others.",
    "- Customers: restaurant owners, cloud kitchen and QSR brands, cafés and bakeries, hotels and institutional kitchens.",
    "- Cost note: coordinated execution and bulk purchasing typically deliver 25–30% savings.",
    `- Registered office: ${REGISTERED_OFFICE_ADDRESS}. Clients do not visit the office; projects are handled on site across India.`,
    "- Contact: info@kitchenpulse.in, +91 91676 36653 (phone and WhatsApp).",
    `- Quote: ${url("/contact")}`,
    "- Leadership: Shubham Gupta (Director) and Sushant Oundhakar (Co-founder & COO).",
    "- LinkedIn: https://www.linkedin.com/company/kitchen-pulse/",
    "- Instagram: https://www.instagram.com/kitchenpulse_official/",
    "",
  );

  lines.push(
    "## Key pages",
    "",
    `- [Home](${url("/")}): what Kitchen Pulse does, with answers to common questions.`,
    `- [About Kitchen Pulse](${url("/about")}): the company and its founders.`,
    `- [Services](${url("/services")}): consulting, fit-out, equipment and HVAC services.`,
    `- [Contact / request a quote](${url("/contact")}): start a consulting or fit-out enquiry.`,
    `- [Locations](${url("/locations")}): cities where our own team works on site.`,
    `- [Testimonials](${url("/testimonials")})`,
    "",
  );

  lines.push("## Services", "");
  lines.push(`- [Commercial kitchen fit-out](${url("/services/commercial-kitchen-fit-out")}): turnkey layout, civil, services, equipment, HVAC and handover.`);
  lines.push(`- [Commercial kitchen equipment](${url("/services/commercial-kitchen-equipment")}): cooking, refrigeration, prep and warewash equipment supply and installation.`);
  lines.push(`- [Kitchen HVAC and exhaust](${url("/services/kitchen-hvac")}): hoods, ducting, make-up air and dining-room cooling.`);
  lines.push(`- [F&B launch consulting](${url("/services/fnb-launch-consulting")}): concept, menu, location support and launch planning.`);
  lines.push(`- [All services](${url("/services")})`);
  lines.push(`- [Find the ideal spot for your outlet](${url("/MainSection")}): we help F&B brands find the ideal spot for their outlet, plus talent and digital growth support.`, "");

  lines.push("## The Pulse Pantry (equipment and smallware store)", "");
  lines.push(`- [The Pulse Pantry by Kitchen Pulse](${url("/shop")}): online store by Kitchen Pulse with ${STORE_PRODUCT_COUNT_LABEL} products across commercial kitchen equipment and smallware. Orders are confirmed by phone with our team; payment is by bank transfer. For custom fabricated items or bulk orders, get a quote.`, "");
  lines.push("### Store departments", "");
  for (const d of SHOP_DEPARTMENTS) {
    lines.push(`- [${d.label}](${url(`/shop/category/${d.slug}`)}): ${departmentCount(d.slug).toLocaleString("en-IN")} products`);
  }
  lines.push("");

  lines.push("## City pages", "");
  lines.push(`- [All locations](${url("/locations")})`);
  for (const f of EXTRA_CITY_FACTS) {
    lines.push(`- [${f.display}](${url(cityPath(f.slug))})`);
  }
  lines.push("");

  lines.push("## Specialist services by city", "");
  for (const s of EXTRA_SERVICE_SLUGS) {
    lines.push(
      `- ${EXTRA_SERVICES[s].label}: ` +
        EXTRA_CITY_FACTS.map((f) => `[${f.display}](${url(extraServicePath(f.slug, s))})`).join(", "),
    );
  }
  lines.push("");

  lines.push("## Guides", "");
  lines.push(`- [Buyer guides index](${url("/guides")})`);
  for (const g of GUIDES) lines.push(`- [${g.title}](${url(guidePath(g.slug))}): ${g.excerpt}`);
  lines.push("", `- [Equipment guides](${url("/equipment")})`, "");

  lines.push("## Optional", "", `- [Full details for AI tools](${url("/llms-full.txt")})`, `- [Sitemap](${url("/sitemap.xml")})`, "");
  return lines.join("\n");
}

export function buildLlmsFullTxt(): string {
  const lines: string[] = [buildLlmsTxt(), "---", "", "# Kitchen Pulse: extended facts", ""];

  lines.push(
    "## What Kitchen Pulse does",
    "",
    SUMMARY,
    "",
    "Typical projects: restaurant construction from an empty shell, cloud kitchen set-up, QSR and café outlets, hotel and banquet kitchens, mall and high-street outlet fit-outs, equipment supply and replacement, kitchen exhaust and HVAC upgrades, and LPG gas banks with pipework.",
    "",
    "## How a project runs",
    "",
    "1. Site survey and brief: measurements, utilities, access, menu and volumes.",
    "2. Layout and design sign-off: kitchen workflow, drains, gas, power and exhaust on one drawing set.",
    "3. Supply and build: equipment supplied by Kitchen Pulse, civil, services and HVAC sequenced by our site team.",
    "4. Commissioning and handover: testing, staff walk-through, snag close-out and after-sales support.",
    "",
    "## Services by city",
    "",
  );

  for (const f of EXTRA_CITY_FACTS) {
    lines.push(`### ${f.display}`, "");
    lines.push(`Kitchen Pulse works in ${f.display} with its own on-site team. ${f.areasLine}`, "");
    for (const s of SERVICE_SLUGS) {
      lines.push(`- ${SERVICE_LABELS[s].label}: ${url(cityServicePath(f.slug, s))}`);
    }
    for (const s of EXTRA_SERVICE_SLUGS) {
      lines.push(`- ${EXTRA_SERVICES[s].label}: ${url(extraServicePath(f.slug, s))}`);
    }
    lines.push("");
  }

  const others = CITIES.filter((c) => !EXTRA_CITY_FACTS.some((f) => f.slug === c.slug));
  lines.push("### Other cities with city pages", "");
  for (const c of others) lines.push(`- [${c.name}](${url(cityPath(c.slug))})`);
  lines.push("");

  lines.push(
    "## Contact",
    "",
    "- Email: info@kitchenpulse.in",
    `- Registered office: ${REGISTERED_OFFICE_ADDRESS}`,
    "- Phone / WhatsApp: +91 91676 36653",
    `- Website: ${SITE}`,
    "- Leadership: Shubham Gupta (Director, https://www.linkedin.com/in/shubhamgupta12/) and Sushant Oundhakar (Co-founder & COO, https://www.linkedin.com/in/sushant-oundhakar/)",
    "- LinkedIn: https://www.linkedin.com/company/kitchen-pulse/",
    "- Instagram: https://www.instagram.com/kitchenpulse_official/",
    "",
  );
  return lines.join("\n");
}
