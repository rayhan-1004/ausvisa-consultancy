import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Content Management | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminContentPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const [visas, blogs, faqs, testimonials, stories] = await Promise.all([
    prisma.visaType.findMany({
      orderBy: { displayOrder: "asc" },
      include: { documentRequirements: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.successStory.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  return (
    <AdminContentClient
      visas={visas.map((v) => ({
        id: v.id,
        slug: v.slug,
        subclass: v.subclass,
        title: v.title,
        titleBn: v.titleBn,
        shortDescription: v.shortDescription,
        shortDescriptionBn: v.shortDescriptionBn,
        governmentFeeNote: v.governmentFeeNote,
        serviceChargeLabel: v.serviceChargeLabel,
        isServiceChargeDemo: v.isServiceChargeDemo,
        isActive: v.isActive,
        documentRequirements: v.documentRequirements.map((r) => ({
          id: r.id,
          name: r.name,
          description: r.description,
          isMandatory: r.isMandatory,
        })),
      }))}
      blogs={blogs.map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        titleBn: b.titleBn,
        excerpt: b.excerpt,
        category: b.category,
        isPublished: b.isPublished,
      }))}
      faqs={faqs.map((f) => ({
        id: f.id,
        question: f.question,
        questionBn: f.questionBn,
        answer: f.answer,
        answerBn: f.answerBn,
        category: f.category,
        isPublished: f.isPublished,
      }))}
      testimonials={testimonials.map((t) => ({
        id: t.id,
        clientName: t.clientName,
        visaLabel: t.visaLabel,
        quote: t.quote,
        isPublished: t.isPublished,
      }))}
      stories={stories.map((s) => ({
        id: s.id,
        slug: s.slug,
        title: s.title,
        clientLabel: s.clientLabel,
        summary: s.summary,
        isPublished: s.isPublished,
      }))}
    />
  );
}
