import { prisma } from "@/lib/prisma";
import type { VisaProcessStep } from "@/data/visa-seed-data";

export interface VisaDetailRecord {
  id: string;
  slug: string;
  subclass: string;
  title: string;
  titleBn: string | null;
  category: string;
  shortDescription: string;
  shortDescriptionBn: string | null;
  overview: string | null;
  eligibility: string[];
  processSteps: VisaProcessStep[];
  governmentFeeNote: string;
  serviceChargeLabel: string | null;
  isServiceChargeDemo: boolean;
  processingTimeNote: string | null;
  documentRequirements: {
    id: string;
    name: string;
    description: string | null;
    isMandatory: boolean;
  }[];
}

export interface BlogListItem {
  id: string;
  slug: string;
  title: string;
  titleBn: string | null;
  excerpt: string;
  excerptBn: string | null;
  category: string | null;
  readTimeMins: number;
  publishedAt: string | null;
  authorName: string | null;
}

export interface BlogDetailItem extends BlogListItem {
  content: string;
}

export async function getAllActiveVisas(): Promise<VisaDetailRecord[]> {
  const rows = await prisma.visaType.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      documentRequirements: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          isMandatory: true,
        },
      },
    },
  });

  return rows.map((v) => ({
    id: v.id,
    slug: v.slug,
    subclass: v.subclass,
    title: v.title,
    titleBn: v.titleBn,
    category: v.category,
    shortDescription: v.shortDescription,
    shortDescriptionBn: v.shortDescriptionBn,
    overview: v.overview,
    eligibility: Array.isArray(v.eligibility) ? (v.eligibility as string[]) : [],
    processSteps: Array.isArray(v.processSteps)
      ? (v.processSteps as unknown as VisaProcessStep[])
      : [],
    governmentFeeNote: v.governmentFeeNote,
    serviceChargeLabel: v.serviceChargeLabel,
    isServiceChargeDemo: v.isServiceChargeDemo,
    processingTimeNote: v.processingTimeNote,
    documentRequirements: v.documentRequirements,
  }));
}

export async function getVisaBySlug(slug: string): Promise<{
  visa: VisaDetailRecord;
  relatedVisas: VisaDetailRecord[];
  faqs: {
    id: string;
    question: string;
    questionBn: string | null;
    answer: string;
    answerBn: string | null;
    category: string;
  }[];
} | null> {
  const row = await prisma.visaType.findFirst({
    where: { slug, isActive: true },
    include: {
      documentRequirements: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          isMandatory: true,
        },
      },
    },
  });

  if (!row) return null;

  const faqCategoryMap: Record<string, string[]> = {
    STUDY: ["Student Visa", "Fees", "General"],
    GRADUATE: ["Student Visa", "Process", "General"],
    SKILLED: ["Skilled Migration", "Fees", "General"],
    EMPLOYER_SPONSORED: ["Skilled Migration", "Process", "General"],
    VISIT: ["Visitor & Family", "Fees", "General"],
    FAMILY: ["Visitor & Family", "Process", "General"],
  };

  const targetCategories = faqCategoryMap[row.category] ?? ["General", "Fees"];

  const [relatedRows, faqRows] = await Promise.all([
    prisma.visaType.findMany({
      where: {
        isActive: true,
        id: { not: row.id },
      },
      orderBy: { displayOrder: "asc" },
      include: {
        documentRequirements: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            isMandatory: true,
          },
        },
      },
    }),
    prisma.faq.findMany({
      where: {
        isPublished: true,
        category: { in: targetCategories },
      },
      orderBy: { sortOrder: "asc" },
      take: 5,
    }),
  ]);

  // Prioritize same-category visas first, then fill up to 3 related visas
  const sortedRelated = [
    ...relatedRows.filter((r) => r.category === row.category),
    ...relatedRows.filter((r) => r.category !== row.category),
  ].slice(0, 3);

  const mapVisa = (v: typeof row): VisaDetailRecord => ({
    id: v.id,
    slug: v.slug,
    subclass: v.subclass,
    title: v.title,
    titleBn: v.titleBn,
    category: v.category,
    shortDescription: v.shortDescription,
    shortDescriptionBn: v.shortDescriptionBn,
    overview: v.overview,
    eligibility: Array.isArray(v.eligibility) ? (v.eligibility as string[]) : [],
    processSteps: Array.isArray(v.processSteps)
      ? (v.processSteps as unknown as VisaProcessStep[])
      : [],
    governmentFeeNote: v.governmentFeeNote,
    serviceChargeLabel: v.serviceChargeLabel,
    isServiceChargeDemo: v.isServiceChargeDemo,
    processingTimeNote: v.processingTimeNote,
    documentRequirements: v.documentRequirements,
  });

  return {
    visa: mapVisa(row),
    relatedVisas: sortedRelated.map(mapVisa),
    faqs: faqRows.map((f) => ({
      id: f.id,
      question: f.question,
      questionBn: f.questionBn,
      answer: f.answer,
      answerBn: f.answerBn,
      category: f.category,
    })),
  };
}

export async function getPublishedBlogPosts(): Promise<BlogListItem[]> {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      author: { select: { fullName: true } },
    },
  });

  return posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    titleBn: p.titleBn,
    excerpt: p.excerpt,
    excerptBn: p.excerptBn,
    category: p.category,
    readTimeMins: p.readTimeMins,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    authorName: p.author?.fullName ?? null,
  }));
}

export async function getBlogPostBySlug(slug: string): Promise<{
  post: BlogDetailItem;
  relatedPosts: BlogListItem[];
} | null> {
  const post = await prisma.blogPost.findFirst({
    where: { slug, isPublished: true },
    include: {
      author: { select: { fullName: true } },
    },
  });

  if (!post) return null;

  const related = await prisma.blogPost.findMany({
    where: { isPublished: true, id: { not: post.id } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 3,
    include: {
      author: { select: { fullName: true } },
    },
  });

  return {
    post: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      titleBn: post.titleBn,
      excerpt: post.excerpt,
      excerptBn: post.excerptBn,
      content: post.content,
      category: post.category,
      readTimeMins: post.readTimeMins,
      publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
      authorName: post.author?.fullName ?? null,
    },
    relatedPosts: related.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      titleBn: p.titleBn,
      excerpt: p.excerpt,
      excerptBn: p.excerptBn,
      category: p.category,
      readTimeMins: p.readTimeMins,
      publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
      authorName: p.author?.fullName ?? null,
    })),
  };
}

export async function getAllPublishedFaqs() {
  return prisma.faq.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      question: true,
      questionBn: true,
      answer: true,
      answerBn: true,
      category: true,
    },
  });
}

export async function getSuccessStoriesAndTestimonials() {
  const [stories, testimonials] = await Promise.all([
    prisma.successStory.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "asc" },
      include: {
        visaType: {
          select: { slug: true, subclass: true, title: true },
        },
      },
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return { stories, testimonials };
}
