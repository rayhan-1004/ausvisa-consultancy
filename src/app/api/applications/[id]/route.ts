import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { draftFormDataSchema } from "@/lib/application-schema";

const updateDraftSchema = z.object({
  visaTypeId: z.string().trim().min(1).optional(),
  currentStep: z.coerce.number().int().min(1).max(8).optional(),
  formData: draftFormDataSchema.optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      visaType: {
        include: {
          documentRequirements: {
            orderBy: { sortOrder: "asc" },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }
  if (application.customerId !== session.sub) {
    return NextResponse.json(
      { error: "Forbidden: you can only access your own applications." },
      { status: 403 }
    );
  }

  return NextResponse.json({ application });
}

export async function PATCH(request: Request, context: RouteContext) {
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
      select: { id: true, customerId: true, status: true, formData: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (existing.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only edit your own applications." },
        { status: 403 }
      );
    }
    if (existing.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Submitted applications are read-only and cannot be edited." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = updateDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    if (parsed.data.visaTypeId) {
      const visaExists = await prisma.visaType.findUnique({
        where: { id: parsed.data.visaTypeId },
        select: { id: true },
      });
      if (!visaExists) {
        return NextResponse.json({ error: "Invalid visa type." }, { status: 400 });
      }
    }

    const mergedFormData = parsed.data.formData
      ? {
          ...((existing.formData as Record<string, unknown> | null) ?? {}),
          ...parsed.data.formData,
        }
      : undefined;

    const updated = await prisma.application.update({
      where: { id },
      data: {
        ...(parsed.data.visaTypeId ? { visaTypeId: parsed.data.visaTypeId } : {}),
        ...(parsed.data.currentStep ? { currentStep: parsed.data.currentStep } : {}),
        ...(mergedFormData ? { formData: mergedFormData } : {}),
      },
      select: {
        id: true,
        status: true,
        currentStep: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ ok: true, application: updated });
  } catch (error) {
    console.error("Update draft error:", error);
    return NextResponse.json(
      { error: "Unable to save draft right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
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
      select: { id: true, customerId: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (existing.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only delete your own drafts." },
        { status: 403 }
      );
    }
    if (existing.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Only draft applications can be deleted." },
        { status: 400 }
      );
    }

    await prisma.application.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete draft error:", error);
    return NextResponse.json(
      { error: "Unable to delete draft right now." },
      { status: 500 }
    );
  }
}
