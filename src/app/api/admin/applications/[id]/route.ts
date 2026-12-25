import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  canConsultantOrAdminAccessApplication,
  requireApiRoles,
} from "@/lib/admin-auth";

const ALLOWED_ADMIN_STATUSES = [
  "NEW",
  "DOCUMENT_PENDING",
  "UNDER_REVIEW",
  "SUBMITTED",
  "BIOMETRICS_MEDICAL",
  "APPROVED",
  "REJECTED",
] as const;

const patchSchema = z.object({
  status: z.enum(ALLOWED_ADMIN_STATUSES).optional(),
  statusNote: z.string().trim().max(1000).optional(),
  assignedConsultantId: z.string().trim().nullable().optional(),
  internalNote: z.string().trim().min(1).max(2000).optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      customer: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          customerProfile: true,
        },
      },
      assignedConsultant: { select: { id: true, fullName: true, email: true } },
      visaType: {
        include: {
          documentRequirements: { orderBy: { sortOrder: "asc" } },
        },
      },
      documents: {
        select: {
          id: true,
          requirementId: true,
          documentName: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
          status: true,
          rejectionReason: true,
          uploadedAt: true,
          reviewedAt: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: { fullName: true, role: true } } },
      },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { fullName: true, role: true } } },
      },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }
  if (
    !canConsultantOrAdminAccessApplication(
      auth.session,
      application.assignedConsultantId
    )
  ) {
    return NextResponse.json(
      { error: "Forbidden: this application is not assigned to you." },
      { status: 403 }
    );
  }

  return NextResponse.json({ application });
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const existing = await prisma.application.findUnique({
      where: { id },
      select: { id: true, status: true, assignedConsultantId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (
      !canConsultantOrAdminAccessApplication(
        auth.session,
        existing.assignedConsultantId
      )
    ) {
      return NextResponse.json(
        { error: "Forbidden: this application is not assigned to you." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Only SUPER_ADMIN can assign/reassign consultants
    if (data.assignedConsultantId !== undefined) {
      if (auth.session.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { error: "Forbidden: only Super Admin can assign consultants." },
          { status: 403 }
        );
      }
      if (data.assignedConsultantId) {
        const target = await prisma.user.findUnique({
          where: { id: data.assignedConsultantId },
          select: { id: true, role: true, isActive: true },
        });
        if (
          !target ||
          !target.isActive ||
          (target.role !== "CONSULTANT" && target.role !== "SUPER_ADMIN")
        ) {
          return NextResponse.json(
            { error: "Invalid active consultant selected." },
            { status: 400 }
          );
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id },
        data: {
          ...(data.status ? { status: data.status } : {}),
          ...(data.assignedConsultantId !== undefined
            ? { assignedConsultantId: data.assignedConsultantId || null }
            : {}),
        },
        select: {
          id: true,
          status: true,
          assignedConsultantId: true,
          updatedAt: true,
        },
      });

      if (data.status && data.status !== existing.status) {
        await tx.applicationStatusHistory.create({
          data: {
            applicationId: id,
            fromStatus: existing.status,
            toStatus: data.status,
            note: data.statusNote || null,
            changedById: auth.session.sub,
          },
        });
      }

      let createdNote = null;
      if (data.internalNote) {
        createdNote = await tx.applicationNote.create({
          data: {
            applicationId: id,
            authorId: auth.session.sub,
            content: data.internalNote,
          },
          include: {
            author: { select: { fullName: true, role: true } },
          },
        });
      }

      return { app, createdNote };
    });

    return NextResponse.json({
      ok: true,
      application: updated.app,
      note: updated.createdNote,
    });
  } catch (error) {
    console.error("Admin update application error:", error);
    return NextResponse.json(
      { error: "Unable to update application." },
      { status: 500 }
    );
  }
}
