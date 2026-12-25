import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { getPublishedBlogPosts } from "@/lib/public-data";
import { BlogListClient } from "@/components/blog/BlogListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Australian Visa Blog & Guides | ${siteSettings.agencyName}`,
  description:
    "Read practical guides on Australian Student Visas, Skilled Migration (189/190/491), Visitor Visas, Employer Sponsorship, Partner Visas, and IELTS/PTE preparation.",
  openGraph: {
    title: `Australian Visa Blog & Guides | ${siteSettings.agencyName}`,
    description:
      "Practical Australian migration guides and documentation checklists from our private advisory team.",
    type: "website",
  },
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  return <BlogListClient posts={posts} />;
}
