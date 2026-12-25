import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { PolicyPageLayout } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: `Refund Policy | ${siteSettings.agencyName}`,
  description: `Clear refund terms for consultancy fees versus non-refundable third-party and government charges at ${siteSettings.agencyName}.`,
  openGraph: {
    title: `Refund Policy | ${siteSettings.agencyName}`,
    description:
      "How private consultancy fee refunds and non-refundable government charges are handled.",
    type: "website",
  },
};

export default function RefundPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrowEn="Billing & Refunds"
      eyebrowBn="ফি ও রিফান্ড নীতি"
      titleEn="Refund Policy"
      titleBn="রিফান্ড নীতি"
      updatedLabel="Effective: 2026"
      sections={[
        {
          heading: "1. Separation of Government & Third-Party Fees",
          paragraphs: [
            "Official Australian Government visa application charges, skills assessment fees, health examination costs, biometrics, and English test fees are paid to external authorities and are governed strictly by those authorities' policies. We cannot refund fees paid to the Australian Government or third parties.",
          ],
        },
        {
          heading: "2. Private Consultancy Service Charges",
          paragraphs: [
            "Our private consultancy charges compensate for professional advisory time, eligibility reviews, document auditing, and application preparation. Exact milestone and refund terms are confirmed in writing in your engagement agreement before payment.",
            "If you withdraw before substantial document preparation begins, unused milestone amounts may be eligible for a partial refund less administrative and completed-consultation costs.",
          ],
        },
        {
          heading: "3. Visa Refusals & Client Withdrawals",
          paragraphs: [
            "Because visa decisions are made exclusively by the Department of Home Affairs, professional service fees for work already completed are non-refundable if an application is refused, delayed, or withdrawn due to changed personal circumstances or undisclosed information.",
          ],
        },
      ]}
    />
  );
}
