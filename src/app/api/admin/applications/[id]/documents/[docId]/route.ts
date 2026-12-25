import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  canConsultantOrAdminAccessApplication,
  requireApiRoles,
} from "@/lib/admin-auth";
import { notifyUser } from "@/lib/notifications";

const reviewSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  rejectionReason: z.string().trim().max(1000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; docId: string }> }
) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT"]);
    if (!auth.ok) return auth.response;

    const { id: applicationId, docId } = await context.params;
    const doc = await prisma.applicationDocument.findUnique({
      where: { id: docId },
      select: {
        id: true,
        applicationId: true,
        documentName: true,
        application: {
          select: {
            customerId: true,
            assignedConsultantId: true,
            applicationCode: true,
            referenceCode: true,
          },
        },
      },
    });

    if (!doc || doc.applicationId !== applicationId) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    if (
      !canConsultantOrAdminAccessApplication(
        auth.session,
        doc.application.assignedConsultantId
      )
    ) {
      return NextResponse.json(
        { error: "Forbidden: this application is not assigned to you." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review action." },
        { status: 400 }
      );
    }

    if (
      parsed.data.action === "REJECT" &&
      (!parsed.data.rejectionReason || parsed.data.rejectionReason.length < 3)
    ) {
      return NextResponse.json(
        { error: "Please provide a clear rejection reason for the applicant." },
        { status: 400 }
      );
    }

    const updated = await prisma.applicationDocument.update({
      where: { id: docId },
      data: {
        status: parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED",
        rejectionReason:
          parsed.data.action === "REJECT"
            ? parsed.data.rejectionReason
            : null,
        reviewedAt: new Date(),
        reviewedById: auth.session.sub,
      },
      select: {
        id: true,
        status: true,
        rejectionReason: true,
        reviewedAt: true,
      },
    });

    const isApproved = parsed.data.action === "APPROVE";
    const appCode =
      doc.application.applicationCode || doc.application.referenceCode;

    await notifyUser({
      userId: doc.application.customerId,
      type: "DOCUMENT_REQUEST",
      title: isApproved
        ? `Document approved: ${doc.documentName}`
        : `Document rejected: ${doc.documentName}`,
      titleBn: isApproved
        ? `ডকুমেন্ট অনুমোদিত: ${doc.documentName}`
        : `ডকুমেন্ট প্রত্যাখ্যাত: ${doc.documentName}`,
      message: isApproved
        ? `Your document "${doc.documentName}" for ${appCode} has been approved.`
        : `Your document "${doc.documentName}" for ${appCode} was rejected. Reason: ${parsed.data.rejectionReason}`,
      messageBn: isApproved
        ? `আবেদন ${appCode}-এর জন্য "${doc.documentName}" অনুমোদিত হয়েছে।`
        : `আবেদন ${appCode}-এর "${doc.documentName}" প্রত্যাখ্যাত হয়েছে। কারণ: ${parsed.data.rejectionReason}`,
      linkUrl: `/dashboard/applications/${applicationId}`,
    });

    return NextResponse.json({ ok: true, document: updated });
  } catch (error) {
    console.error("Admin document review error:", error);
    return NextResponse.json(
      { error: "Unable to review document." },
      { status: 500 }
    );
  }
}
