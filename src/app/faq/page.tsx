import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { getAllPublishedFaqs } from "@/lib/public-data";
import { FaqPageClient } from "@/components/faq/FaqPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Frequently Asked Questions | ${siteSettings.agencyName}`,
  description:
    "Browse answers to common questions about Australian Student, Skilled, Visitor, and Family visas, official government fees, and our independent advisory process.",
  openGraph: {
    title: `Frequently Asked Questions | ${siteSettings.agencyName}`,
    description:
      "Clear answers on Australian visa requirements, fees, and private migration consultancy standards.",
    type: "website",
  },
};

export default async function FaqPage() {
  const faqs = await getAllPublishedFaqs();
  return <FaqPageClient faqs={faqs} />;
}
