import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  calculateSkilledPoints,
  getRecommendedVisas,
  isValidBangladeshMobile,
} from "@/lib/points-calculator";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { notifyUsersByRoles } from "@/lib/notifications";

const eligibilitySchema = z.object({
  visaInterest: z.enum([
    "STUDENT_500",
    "VISITOR_600",
    "SKILLED_PR",
    "WORK_482_186",
    "PARTNER",
    "NOT_SURE",
  ]),
  age: z.coerce
    .number()
    .int()
    .min(16, "Age must be at least 16.")
    .max(80, "Please enter a valid age."),
  maritalStatus: z.enum(["SINGLE", "MARRIED_OR_DE_FACTO"]),
  education: z.enum([
    "DOCTORATE",
    "BACHELOR_OR_MASTER",
    "DIPLOMA_OR_TRADE",
    "BELOW",
  ]),
  englishTestType: z.enum(["IELTS", "PTE", "NONE"]),
  englishBand: z.enum(["SUPERIOR", "PROFICIENT", "COMPETENT", "NONE"]),
  overseasExperienceYears: z.coerce.number().min(0).max(50),
  australianExperienceYears: z.coerce.number().min(0).max(50),
  occupationField: z.string().trim().max(120).optional().or(z.literal("")),
  australianStudyCompleted: z.boolean(),
  partnerPointsOption: z.enum([
    "SINGLE_OR_AU_PARTNER",
    "PARTNER_SKILLS_AND_ENGLISH",
    "PARTNER_ENGLISH_ONLY",
    "PARTNER_NONE",
  ]),
  stateNominationInterest: z.enum(["NONE", "STATE_190", "REGIONAL_491", "BOTH"]),
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidBangladeshMobile, {
      message:
        "Please enter a valid Bangladesh mobile number (e.g. 01712345678 or +8801712345678).",
    }),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  preferredContact: z.enum(["PHONE", "WHATSAPP", "EMAIL"]),
  companyWebsite: z.string().max(200).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (checkRateLimit(`eligibility:${ip}`, 8, 10 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            "Too many eligibility checks submitted recently. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = eligibilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const effectiveEnglishBand =
      data.englishTestType === "NONE" ? "NONE" : data.englishBand;
    const effectivePartnerOption =
      data.maritalStatus === "SINGLE"
        ? "SINGLE_OR_AU_PARTNER"
        : data.partnerPointsOption;

    const points = calculateSkilledPoints({
      age: data.age,
      englishBand: effectiveEnglishBand,
      overseasExperienceYears: data.overseasExperienceYears,
      australianExperienceYears: data.australianExperienceYears,
      education: data.education,
      australianStudyCompleted: data.australianStudyCompleted,
      maritalStatus: data.maritalStatus,
      partnerPointsOption: effectivePartnerOption,
      stateNominationInterest: data.stateNominationInterest,
    });

    const recommendedVisas = getRecommendedVisas(data.visaInterest, points, {
      age: data.age,
      australianStudyCompleted: data.australianStudyCompleted,
      maritalStatus: data.maritalStatus,
      stateNominationInterest: data.stateNominationInterest,
    });

    if (data.companyWebsite && data.companyWebsite.trim() !== "") {
      return NextResponse.json({
        ok: true,
        leadId: "demo-ignored",
        points,
        recommendedVisas,
      });
    }

    const primarySlug = recommendedVisas[0]?.slug;
    const matchedVisa = primarySlug
      ? await prisma.visaType.findUnique({
          where: { slug: primarySlug },
          select: { id: true },
        })
      : null;

    const recommendedLabel = recommendedVisas
      .map((v) => `${v.title} (${v.subclass})`)
      .join(", ");

    const answersPayload = {
      visaInterest: data.visaInterest,
      age: data.age,
      maritalStatus: data.maritalStatus,
      education: data.education,
      englishTestType: data.englishTestType,
      englishBand: effectiveEnglishBand,
      overseasExperienceYears: data.overseasExperienceYears,
      australianExperienceYears: data.australianExperienceYears,
      occupationField: data.occupationField || null,
      australianStudyCompleted: data.australianStudyCompleted,
      partnerPointsOption: effectivePartnerOption,
      stateNominationInterest: data.stateNominationInterest,
      with190Score: points.with190Score,
      with491Score: points.with491Score,
    };

    const lead = await prisma.lead.create({
      data: {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email.toLowerCase(),
        visaTypeId: matchedVisa?.id ?? null,
        source: "ELIGIBILITY_CHECK",
        preferredContact: data.preferredContact,
        message: `Eligibility check (${data.visaInterest}) — Est. points: ${points.baseScore}`,
        answers: answersPayload,
        pointsScore: points.baseScore,
        recommendedVisas: recommendedLabel,
        status: "NEW",
      },
      select: {
        id: true,
        source: true,
        pointsScore: true,
      },
    });

    await notifyUsersByRoles({
      roles: ["SUPER_ADMIN", "STAFF"],
      type: "INFO",
      title: `New eligibility check (${points.baseScore} pts)`,
      titleBn: `নতুন যোগ্যতা যাচাই (${points.baseScore} পয়েন্ট)`,
      message: `${data.fullName} (${data.phone}) completed an eligibility check for ${data.visaInterest}.`,
      messageBn: `${data.fullName} (${data.phone}) যোগ্যতা যাচাই সম্পন্ন করেছেন।`,
      linkUrl: "/admin/leads",
    });

    return NextResponse.json(
      {
        ok: true,
        leadId: lead.id,
        points,
        recommendedVisas,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Eligibility check error:", error);
    return NextResponse.json(
      { error: "Unable to process eligibility check right now. Please try again." },
      { status: 500 }
    );
  }
}
