import { prisma } from "@/lib/prisma";
import {
  FAQ_SEED_DATA,
  VISA_SEED_DATA,
  type VisaProcessStep,
} from "@/data/visa-seed-data";

export interface PublicVisaCardItem {
  id: string;
  slug: string;
  subclass: string;
  title: string;
  titleBn: string | null;
  category: string;
  shortDescription: string;
  shortDescriptionBn: string | null;
  eligibility: string[];
  processSteps: VisaProcessStep[];
  documents: { name: string; description: string | null; isMandatory: boolean }[];
  governmentFeeNote: string;
  serviceChargeLabel: string | null;
  isServiceChargeDemo: boolean;
}

export interface PublicFaqItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
  category: string;
}

export async function getHomePageData(): Promise<{
  visas: PublicVisaCardItem[];
  faqs: PublicFaqItem[];
  fromDatabase: boolean;
}> {
  try {
    const [dbVisas, dbFaqs] = await Promise.all([
      prisma.visaType.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
        include: {
          documentRequirements: {
            orderBy: { sortOrder: "asc" },
            select: {
              name: true,
              description: true,
              isMandatory: true,
            },
          },
        },
      }),
      prisma.faq.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: "asc" },
        take: 6,
      }),
    ]);

    if (dbVisas.length > 0) {
      return {
        visas: dbVisas.map((v) => ({
          id: v.id,
          slug: v.slug,
          subclass: v.subclass,
          title: v.title,
          titleBn: v.titleBn,
          category: v.category,
          shortDescription: v.shortDescription,
          shortDescriptionBn: v.shortDescriptionBn,
          eligibility: Array.isArray(v.eligibility)
            ? (v.eligibility as string[])
            : [],
          processSteps: Array.isArray(v.processSteps)
            ? (v.processSteps as unknown as VisaProcessStep[])
            : [],
          documents: v.documentRequirements,
          governmentFeeNote: v.governmentFeeNote,
          serviceChargeLabel: v.serviceChargeLabel,
          isServiceChargeDemo: v.isServiceChargeDemo,
        })),
        faqs: dbFaqs.map((f) => ({
          id: f.id,
          question: f.question,
          questionBn: f.questionBn,
          answer: f.answer,
          answerBn: f.answerBn,
          category: f.category,
        })),
        fromDatabase: true,
      };
    }
  } catch (error) {
    console.warn(
      "Database unavailable during home page load; using fallback seed data.",
      error instanceof Error ? error.message : error
    );
  }

  return {
    visas: VISA_SEED_DATA.map((v, index) => ({
      id: `fallback-${index + 1}`,
      slug: v.slug,
      subclass: v.subclass,
      title: v.title,
      titleBn: v.titleBn,
      category: v.category,
      shortDescription: v.shortDescription,
      shortDescriptionBn: v.shortDescriptionBn,
      eligibility: v.eligibility,
      processSteps: v.processSteps,
      documents: v.documents,
      governmentFeeNote: v.governmentFeeNote,
      serviceChargeLabel: v.serviceChargeLabel,
      isServiceChargeDemo: v.isServiceChargeDemo,
    })),
    faqs: FAQ_SEED_DATA.map((f, index) => ({
      id: `fallback-faq-${index + 1}`,
      question: f.question,
      questionBn: f.questionBn,
      answer: f.answer,
      answerBn: f.answerBn,
      category: f.category,
    })),
    fromDatabase: false,
  };
}
