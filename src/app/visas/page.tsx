import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { getAllActiveVisas } from "@/lib/public-data";
import { VisasListClient } from "@/components/visas/VisasListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Australian Visa Pathways | ${siteSettings.agencyName}`,
  description:
    "Explore all 10 Australian visa pathways including Student (500), Visitor (600), Skilled (189/190/491), Skills in Demand (482), Employer Nomination (186), Partner (309/100), Graduate (485), and Parent visas.",
  openGraph: {
    title: `Australian Visa Pathways | ${siteSettings.agencyName}`,
    description:
      "Search and compare Australian study, skilled, work, visitor, and family visa subclasses with document checklists and transparent fee notes.",
    type: "website",
  },
};

export default async function VisasPage() {
  const visas = await getAllActiveVisas();
  return <VisasListClient visas={visas} />;
}
