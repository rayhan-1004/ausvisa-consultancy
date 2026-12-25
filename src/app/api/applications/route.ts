import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import {
  EMPTY_APPLICATION_FORM,
  draftFormDataSchema,
} from "@/lib/application-schema";

const createDraftSchema = z.object({
  visaTypeId: z.string().trim().min(1, "Please select a visa pathway."),
  currentStep: z.coerce.number().int().min(1).max(8).optional().default(2),
  formData: draftFormDataSchema.optional(),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json(
      { error: "Only customer accounts can access customer applications." },
      { status: 403 }
    );
  }

  const applications = await prisma.application.findMany({
    where: { customerId: session.sub },
    orderBy: { updatedAt: "desc" },
    include: {
      visaType: {
        select: { id: true, slug: true, subclass: true, title: true, titleBn: true },
      },
    },
  });

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Only customer accounts can create visa applications." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = createDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid draft payload." },
        { status: 400 }
      );
    }

    const visa = await prisma.visaType.findUnique({
      where: { id: parsed.data.visaTypeId },
      select: { id: true, title: true, subclass: true },
    });
    if (!visa) {
      return NextResponse.json(
        { error: "Selected visa type was not found." },
        { status: 404 }
      );
    }

    const draftRef = `DRAFT-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const initialFormData = {
      ...EMPTY_APPLICATION_FORM,
      email: session.email,
      ...(parsed.data.formData ?? {}),
    };

    const application = await prisma.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          referenceCode: draftRef,
          customerId: session.sub,
          visaTypeId: visa.id,
          status: "DRAFT",
          currentStep: parsed.data.currentStep,
          formData: initialFormData,
        },
        include: {
          visaType: {
            select: { id: true, slug: true, subclass: true, title: true, titleBn: true },
          },
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId: created.id,
          fromStatus: null,
          toStatus: "DRAFT",
          note: `Draft application started for ${visa.title} (${visa.subclass}).`,
          changedById: session.sub,
        },
      });

      return created;
    });

    return NextResponse.json({ ok: true, application }, { status: 201 });
  } catch (error) {
    console.error("Create application draft error:", error);
    return NextResponse.json(
      { error: "Unable to create application draft right now." },
      { status: 500 }
    );
  }
}
