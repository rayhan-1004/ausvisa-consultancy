import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { EligibilityWizardClient } from "@/components/eligibility/EligibilityWizardClient";

export const metadata: Metadata = {
  title: `Australian Visa Eligibility Checker & Points Calculator | ${siteSettings.agencyName}`,
  description:
    "Check your primary Australian visa eligibility and estimate your Skilled Migration points (189/190/491) in three quick steps.",
  openGraph: {
    title: `Australian Visa Eligibility Checker | ${siteSettings.agencyName}`,
    description:
      "Multi-step Australian visa eligibility checker with simplified skilled points estimator and pathway recommendations.",
    type: "website",
  },
};

export default function EligibilityPage() {
  return <EligibilityWizardClient />;
}
