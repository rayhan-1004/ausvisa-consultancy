import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getVisaBySlug } from "@/lib/public-data";
import { VisaDetailClient } from "@/components/visas/VisaDetailClient";

export const dynamic = "force-dynamic";

interface VisaDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: VisaDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getVisaBySlug(slug);
  if (!data) {
    return {
      title: `Visa Pathway Not Found | ${siteSettings.agencyName}`,
    };
  }

  const title = `${data.visa.title} (${data.visa.subclass}) | ${siteSettings.agencyName}`;
  return {
    title,
    description: data.visa.shortDescription,
    openGraph: {
      title,
      description: data.visa.shortDescription,
      type: "article",
    },
  };
}

export default async function VisaDetailPage({ params }: VisaDetailPageProps) {
  const { slug } = await params;
  const data = await getVisaBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <VisaDetailClient
      visa={data.visa}
      relatedVisas={data.relatedVisas}
      faqs={data.faqs}
    />
  );
}
