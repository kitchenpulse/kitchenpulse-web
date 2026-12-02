import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideView from "@/components/guides/GuideView";
import { SITE_URL, getGuide, guidePath, listGuideSlugs } from "@/lib/guides";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return listGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const path = guidePath(guide.slug);
  const ogTitle = `${guide.metaTitle} | Kitchen Pulse`;
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: ogTitle,
      description: guide.description,
      url: `${SITE_URL}${path}`,
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
      authors: ["Kitchen Pulse"],
      images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: guide.description,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  return <GuideView guide={guide} />;
}
