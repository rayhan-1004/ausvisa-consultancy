import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { getSuccessStoriesAndTestimonials } from "@/lib/public-data";
import { SuccessStoriesClient } from "@/components/stories/SuccessStoriesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Success Stories & Testimonials | ${siteSettings.agencyName}`,
  description:
    "Illustrative demo case studies and client testimonials showcasing our structured Australian visa documentation workflow.",
  openGraph: {
    title: `Success Stories & Testimonials | ${siteSettings.agencyName}`,
    description:
      "Review demo case studies and client feedback on our Australian visa advisory process.",
    type: "website",
  },
};

export default async function SuccessStoriesPage() {
  const { stories, testimonials } = await getSuccessStoriesAndTestimonials();
  return <SuccessStoriesClient stories={stories} testimonials={testimonials} />;
}
