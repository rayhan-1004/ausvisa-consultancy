import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { PolicyPageLayout } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: `Legal Disclaimer | ${siteSettings.agencyName}`,
  description: `Important independent private agency disclaimer for ${siteSettings.agencyName}. Not affiliated with the Australian Government.`,
  openGraph: {
    title: `Legal Disclaimer | ${siteSettings.agencyName}`,
    description:
      "Independent private consultancy notice, official government portal reference, and no-guarantee disclosure.",
    type: "website",
  },
};

export default function DisclaimerPage() {
  return (
    <PolicyPageLayout
      eyebrowEn="Official Notice"
      eyebrowBn="আইনি ডিসক্লেইমার"
      titleEn="Legal Disclaimer"
      titleBn="আইনি ডিসক্লেইমার"
      updatedLabel="Effective: 2026"
      sections={[
        {
          heading: "1. Not Affiliated With the Australian Government",
          paragraphs: [
            siteSettings.disclaimerEn,
            "You are not required to use a private consultancy to apply for an Australian visa. Official forms, current visa pricing, and direct online lodgement are available at immi.homeaffairs.gov.au.",
          ],
        },
        {
          heading: "2. General Information Only",
          paragraphs: [
            "Articles, visa summaries, document checklists, and FAQs published on this website are provided for general educational purposes only and do not constitute formal legal or migration advice tailored to your individual circumstances.",
          ],
        },
        {
          heading: "3. Policy, Fee & Demo Data Notice",
          paragraphs: [
            "Australian immigration legislation, occupation lists, points requirements, and government fees change periodically. Government fees are never estimated arbitrarily on this site and must always be confirmed against the official Department of Home Affairs fee schedule before lodgement.",
            "Any consultancy fees, team profiles, testimonials, or case studies labeled DEMO are illustrative placeholders.",
          ],
        },
      ]}
    />
  );
}
