import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LocationServiceView from "@/components/locations/LocationServiceView";
import ExtraServiceView from "@/components/locations/ExtraServiceView";
import { EXTRA_CITY_SLUGS, EXTRA_SERVICE_SLUGS, getExtraPage, isExtraServiceSlug } from "@/lib/locations/extra";
import { getCity, getCitySlugs, isServiceSlug } from "@/lib/locations";
import { SERVICE_SLUGS } from "@/lib/locations/types";
import { cityServicePath } from "@/lib/locations/constants";
import { buildPageMetadata } from "@/lib/locations/metadata";

type Props = {
  params: Promise<{ city: string; service: string }>;
};

export function generateStaticParams() {
  return [
    ...getCitySlugs().flatMap((city) =>
      SERVICE_SLUGS.map((service) => ({ city, service })),
    ),
    ...EXTRA_CITY_SLUGS.flatMap((city) =>
      EXTRA_SERVICE_SLUGS.map((service) => ({ city, service })),
    ),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, service } = await params;
  if (isExtraServiceSlug(service)) {
    const extra = getExtraPage(city, service);
    if (!extra) return {};
    return buildPageMetadata(
      extra.title,
      extra.metaDescription,
      cityServicePath(city, service as never),
    );
  }
  if (!isServiceSlug(service)) return {};
  const page = getCity(city);
  if (!page) return {};
  const data = page.services[service];
  return buildPageMetadata(
    data.title,
    data.metaDescription,
    cityServicePath(page.slug, service),
  );
}

export default async function CityServicePage({ params }: Props) {
  const { city, service } = await params;
  if (isExtraServiceSlug(service)) {
    const extra = getExtraPage(city, service);
    if (!extra) notFound();
    return <ExtraServiceView page={extra} />;
  }
  if (!isServiceSlug(service)) notFound();
  const page = getCity(city);
  if (!page) notFound();
  return <LocationServiceView city={page} service={service} />;
}
