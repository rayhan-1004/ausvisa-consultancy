import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { prisma } from "@/lib/prisma";
import { AboutClient } from "@/components/about/AboutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `About Us | ${siteSettings.agencyName}`,
  description: `Learn about ${siteSettings.agencyName}, our independent Australian visa advisory workflow, ethical standards, and bilingual client support.`,
  openGraph: {
    title: `About Us | ${siteSettings.agencyName}`,
    description:
      "Independent private Australian visa advisory focused on structured document audits and transparent fee separation.",
    type: "website",
  },
};

export default async function AboutPage() {
  const visaCount = await prisma.visaType.count({ where: { isActive: true } });
  return <AboutClient visaCount={visaCount} />;
}
