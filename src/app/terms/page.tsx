import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { PolicyPageLayout } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: `Terms of Service | ${siteSettings.agencyName}`,
  description: `Terms governing website use, private advisory engagements, fee separation, and client responsibilities at ${siteSettings.agencyName}.`,
  openGraph: {
    title: `Terms of Service | ${siteSettings.agencyName}`,
    description:
      "Service scope, client responsibilities, and independent consultancy terms.",
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <PolicyPageLayout
      eyebrowEn="Legal Terms"
      eyebrowBn="সেবার শর্তাবলি"
      titleEn="Terms of Service"
      titleBn="সেবার শর্তাবলি"
      updatedLabel="Effective: 2026"
      sections={[
        {
          heading: "1. Independent Private Consultancy",
          paragraphs: [
            `${siteSettings.agencyName} provides private visa documentation, eligibility review, and migration advisory services. Using this website or submitting an inquiry does not create an agency-client engagement until a written service agreement is accepted.`,
          ],
        },
        {
          heading: "2. No Guarantee of Visa Outcome",
          paragraphs: [
            "All Australian visa decisions, processing times, and invitation rounds are determined solely by the Australian Government and the Department of Home Affairs. We do not guarantee visa grants, invitation outcomes, or fixed processing durations.",
          ],
        },
        {
          heading: "3. Accuracy of Client Information",
          paragraphs: [
            "Clients are solely responsible for the truthfulness, completeness, and authenticity of all personal statements and documents provided to us. Providing misleading or fraudulent documents may result in immediate termination of services and serious immigration consequences.",
          ],
        },
        {
          heading: "4. Fees & Regulatory Changes",
          paragraphs: [
            "Official Australian Government visa application charges, skills assessment fees, medical exams, and English test fees are separate from our private consultancy service charges and are subject to change by third-party authorities without notice.",
            "Australian migration laws, occupation lists, and eligibility thresholds may change at any time. Website content is general information and should be verified against current official rules before lodging.",
          ],
        },
      ]}
    />
  );
}
