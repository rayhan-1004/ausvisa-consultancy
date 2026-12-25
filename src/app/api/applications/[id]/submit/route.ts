import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { fullSubmissionSchema } from "@/lib/application-schema";
import { notifyUsersByRoles } from "@/lib/notifications";

function generateApplicationCode(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomInt(1000, 9999);
  return `AVC-APP-${y}${m}${d}-${rand}`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.application.findUnique({
      where: { id },
      include: {
        visaType: { select: { id: true, title: true, subclass: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (existing.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only submit your own applications." },
        { status: 403 }
      );
    }
    if (existing.status !== "DRAFT") {
      return NextResponse.json(
        { error: "This application has already been submitted." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const rawFormData = body?.formData ?? existing.formData ?? {};
    const parsed = fullSubmissionSchema.safeParse(rawFormData);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all required application fields before submitting.",
        },
        { status: 400 }
      );
    }

    const applicationCode = generateApplicationCode();
    const submittedAt = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id },
        data: {
          applicationCode,
          referenceCode: applicationCode,
          status: "NEW",
          currentStep: 8,
          formData: parsed.data,
          applicantNotes: parsed.data.additionalNote || null,
          submittedAt,
        },
        select: {
          id: true,
          applicationCode: true,
          status: true,
          submittedAt: true,
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId: id,
          fromStatus: "DRAFT",
          toStatus: "NEW",
          note: `Application submitted by applicant (${applicationCode}).`,
          changedById: session.sub,
        },
      });

      return app;
    });

    await notifyUsersByRoles({
      roles: ["SUPER_ADMIN"],
      type: "APPLICATION_UPDATE",
      title: `New application submitted (${applicationCode})`,
      titleBn: `নতুন আবেদন জমা হয়েছে (${applicationCode})`,
      message: `${session.fullName} submitted a ${existing.visaType.title} application (${applicationCode}).`,
      messageBn: `${session.fullName} ${existing.visaType.title} ভিসার আবেদন (${applicationCode}) জমা দিয়েছেন।`,
      linkUrl: `/admin/applications/${id}`,
    });

    return NextResponse.json({ ok: true, application: updated }, { status: 200 });
  } catch (error) {
    console.error("Submit application error:", error);
    return NextResponse.json(
      { error: "Unable to submit your application right now. Please try again." },
      { status: 500 }
    );
  }
}
