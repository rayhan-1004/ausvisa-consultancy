import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { prisma } from "@/lib/prisma";
import { ContactClient } from "@/components/contact/ContactClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Contact & Book Consultation | ${siteSettings.agencyName}`,
  description: `Reach ${siteSettings.agencyName} for private Australian visa consultations, office address, phone, WhatsApp, and online inquiry form.`,
  openGraph: {
    title: `Contact & Book Consultation | ${siteSettings.agencyName}`,
    description:
      "Send an Australian visa inquiry or reach our private advisory desk via phone, email, or WhatsApp.",
    type: "website",
  },
};

export default async function ContactPage() {
  const visaOptions = await prisma.visaType.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    select: {
      id: true,
      subclass: true,
      title: true,
      titleBn: true,
    },
  });

  return <ContactClient visaOptions={visaOptions} />;
}
