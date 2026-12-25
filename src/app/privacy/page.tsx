import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { PolicyPageLayout } from "@/components/legal/PolicyPageLayout";

export const metadata: Metadata = {
  title: `Privacy Policy | ${siteSettings.agencyName}`,
  description: `How ${siteSettings.agencyName} collects, stores, and protects personal and visa documentation data.`,
  openGraph: {
    title: `Privacy Policy | ${siteSettings.agencyName}`,
    description:
      "Confidentiality and data handling practices for private Australian visa advisory clients.",
    type: "website",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrowEn="Legal & Privacy"
      eyebrowBn="আইনি ও গোপনীয়তা নীতি"
      titleEn="Privacy Policy"
      titleBn="গোপনীয়তা নীতি"
      updatedLabel="Effective: 2026"
      sections={[
        {
          heading: "1. Who We Are",
          paragraphs: [
            `${siteSettings.agencyName} is an independent private visa consultancy. We are not affiliated with the Australian Government or the Department of Home Affairs.`,
            "This Privacy Policy explains how we collect, use, store, and safeguard personal information submitted through our website, client portal, and consultation desk.",
          ],
        },
        {
          heading: "2. Information We Collect",
          paragraphs: [
            "We collect contact details (such as full name, phone number, email address) when you submit an inquiry or register a client account, as well as background details and supporting documents you choose to share during a visa eligibility assessment or engagement.",
          ],
        },
        {
          heading: "3. How We Use Your Information",
          paragraphs: [
            "Your information is used strictly to respond to inquiries, assess visa pathway options, prepare document checklists, manage client applications you engage us for, and communicate status updates.",
            "We never sell or rent client personal data to third-party marketers.",
          ],
        },
        {
          heading: "4. Disclosure & Security",
          paragraphs: [
            "Client information is shared only where necessary to deliver agreed services (for example, submitting authorized applications to official portals or skills assessing bodies with your consent) or where required by law.",
            "We protect portal accounts using hashed passwords and HTTP-only signed sessions. You may request access to, correction of, or deletion of your personal records by emailing us.",
          ],
        },
      ]}
    />
  );
}
