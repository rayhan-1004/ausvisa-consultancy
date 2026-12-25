import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getBlogPostBySlug } from "@/lib/public-data";
import { BlogDetailClient } from "@/components/blog/BlogDetailClient";

export const dynamic = "force-dynamic";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBlogPostBySlug(slug);
  if (!data) {
    return {
      title: `Article Not Found | ${siteSettings.agencyName}`,
    };
  }

  const title = `${data.post.title} | ${siteSettings.agencyName}`;
  return {
    title,
    description: data.post.excerpt,
    openGraph: {
      title,
      description: data.post.excerpt,
      type: "article",
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const data = await getBlogPostBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <BlogDetailClient post={data.post} relatedPosts={data.relatedPosts} />
  );
}
