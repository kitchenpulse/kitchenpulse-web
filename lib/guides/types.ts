export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "h3"; text: string }
  | { type: "note"; text: string };

export type GuideSection = {
  /** H2 heading. The anchor id is derived from this. */
  heading: string;
  blocks: GuideBlock[];
};

export type GuideFaq = { q: string; a: string };

export type GuideRelatedLink = { href: string; label: string };

export type Guide = {
  slug: string;
  /** Short title used on cards, breadcrumbs and in the <title> */
  title: string;
  /** <title> (the layout template appends | Kitchen Pulse) */
  metaTitle: string;
  /** On-page H1 */
  h1: string;
  /** Meta description (aim for <= 160 chars) */
  description: string;
  /** Card excerpt on the /guides index */
  excerpt: string;
  category: string;
  datePublished: string; // ISO yyyy-mm-dd
  dateModified: string; // ISO yyyy-mm-dd
  readMinutes: number;
  intro: string[];
  sections: GuideSection[];
  faqs: GuideFaq[];
  /**
   * When true, the FAQs are emitted only as FAQPage JSON-LD: no visible FAQ
   * section and no FAQ entry in the contents list.
   */
  faqSchemaOnly?: boolean;
  ctaHeading: string;
  ctaBody: string;
  whatsappMessage: string;
  related: GuideRelatedLink[];
};
