import JsonLdScript from "@/components/locations/JsonLdScript";
import { faqPageJsonLd, type Faq } from "@/lib/schema";

const playfair = { fontFamily: "'Playfair Display', Georgia, serif" };

/**
 * Visible FAQ section plus matching FAQPage JSON-LD.
 * Pass `schema={false}` when the page already emits FAQPage JSON-LD for the
 * same questions, so the page does not carry two FAQPage blocks.
 */
export default function FaqBlock({
  faqs,
  heading = "Frequently asked questions",
  schema = true,
  tinted = false,
}: {
  faqs: Faq[];
  heading?: string;
  schema?: boolean;
  tinted?: boolean;
}) {
  return (
    <section className={tinted ? "bg-[#171614]" : undefined}>
      {schema ? <JsonLdScript data={faqPageJsonLd(faqs)} /> : null}
      <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          {heading}
        </h2>
        <dl className="mt-10 space-y-8">
          {faqs.map((item) => (
            <div key={item.q}>
              <dt className="text-lg font-semibold">{item.q}</dt>
              <dd className="mt-2 leading-relaxed text-[#b0aaa2]">{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
