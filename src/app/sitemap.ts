import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/visas",
    "/eligibility",
    "/book-consultation",
    "/about",
    "/contact",
    "/blog",
    "/faq",
    "/success-stories",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/disclaimer",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/visas" || path === "/blog" ? "weekly" : "monthly",
    priority: path === "" ? 1.0 : path === "/visas" ? 0.9 : 0.7,
  }));

  try {
    const [visas, posts] = await Promise.all([
      prisma.visaType.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const visaEntries: MetadataRoute.Sitemap = visas.map((v) => ({
      url: `${baseUrl}/visas/${v.slug}`,
      lastModified: v.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const blogEntries: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [...staticRoutes, ...visaEntries, ...blogEntries];
  } catch {
    return staticRoutes;
  }
}
