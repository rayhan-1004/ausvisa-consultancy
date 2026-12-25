import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import {
  deleteDocument,
  saveDocument,
  validateUploadedFile,
} from "@/lib/document-storage";
import { notifyUser, notifyUsersByRoles } from "@/lib/notifications";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
        { error: "Only customer accounts can upload application documents." },
        { status: 403 }
      );
    }

    const { id: applicationId } = await context.params;
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      select: {
        id: true,
        customerId: true,
        assignedConsultantId: true,
        applicationCode: true,
        referenceCode: true,
        visaTypeId: true,
        status: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }
    if (application.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only upload documents to your own application." },
        { status: 403 }
      );
    }
    if (application.status === "DRAFT") {
      return NextResponse.json(
        {
          error:
            "Documents can only be uploaded after submitting your application. Please submit your draft first.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const requirementId = formData.get("requirementId");
    const file = formData.get("file");

    if (typeof requirementId !== "string" || !requirementId.trim()) {
      return NextResponse.json(
        { error: "Missing document requirementId." },
        { status: 400 }
      );
    }
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a file to upload." },
        { status: 400 }
      );
    }

    const requirement = await prisma.visaDocumentRequirement.findFirst({
      where: {
        id: requirementId,
        visaTypeId: application.visaTypeId,
      },
      select: { id: true, name: true },
    });

    if (!requirement) {
      return NextResponse.json(
        { error: "Document requirement does not match this application's visa type." },
        { status: 400 }
      );
    }

    const existingDoc = await prisma.applicationDocument.findUnique({
      where: {
        applicationId_requirementId: {
          applicationId: application.id,
          requirementId: requirement.id,
        },
      },
      select: {
        id: true,
        status: true,
        storedName: true,
      },
    });

    if (existingDoc && (existingDoc.status === "APPROVED" || existingDoc.status === "VERIFIED")) {
      return NextResponse.json(
        {
          error:
            "This document has already been approved and cannot be replaced.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validation = validateUploadedFile(file.type, file.size, buffer);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: validation.status }
      );
    }

    const { storedName } = await saveDocument(buffer, validation.extension);
    const originalName = file.name.slice(0, 200) || `document${validation.extension}`;
    const uploadedAt = new Date();

    let savedDoc;
    try {
      savedDoc = await prisma.applicationDocument.upsert({
        where: {
          applicationId_requirementId: {
            applicationId: application.id,
            requirementId: requirement.id,
          },
        },
        update: {
          documentName: requirement.name,
          originalName,
          storedName,
          mimeType: validation.mimeType,
          sizeBytes: buffer.length,
          fileSizeBytes: buffer.length,
          status: "PENDING",
          rejectionReason: null,
          reviewerNotes: null,
          reviewedAt: null,
          reviewedById: null,
          uploadedById: session.sub,
          uploadedAt,
        },
        create: {
          applicationId: application.id,
          requirementId: requirement.id,
          documentName: requirement.name,
          originalName,
          storedName,
          mimeType: validation.mimeType,
          sizeBytes: buffer.length,
          fileSizeBytes: buffer.length,
          status: "PENDING",
          rejectionReason: null,
          uploadedById: session.sub,
          uploadedAt,
        },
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
        },
      });
    } catch (dbErr) {
      // Roll back newly written file if DB upsert fails
      await deleteDocument(storedName).catch(() => {});
      throw dbErr;
    }

    // If replacing an existing file, delete the old file from private storage
    if (existingDoc?.storedName && existingDoc.storedName !== storedName) {
      await deleteDocument(existingDoc.storedName).catch((err) => {
        console.error("Failed to remove replaced document file:", err);
      });
    }

    const appCode = application.applicationCode || application.referenceCode;
    const notifPayload = {
      type: "DOCUMENT_REQUEST" as const,
      title: existingDoc
        ? `Document re-uploaded (${appCode})`
        : `Document uploaded (${appCode})`,
      titleBn: existingDoc
        ? `ডকুমেন্ট পুনরায় আপলোড হয়েছে (${appCode})`
        : `নতুন ডকুমেন্ট আপলোড হয়েছে (${appCode})`,
      message: `${session.fullName} uploaded "${requirement.name}" for ${appCode}.`,
      messageBn: `${session.fullName} আবেদন ${appCode}-এর জন্য "${requirement.name}" আপলোড করেছেন।`,
      linkUrl: `/admin/applications/${application.id}`,
    };

    if (application.assignedConsultantId) {
      await notifyUser({
        userId: application.assignedConsultantId,
        ...notifPayload,
      });
    } else {
      await notifyUsersByRoles({
        roles: ["SUPER_ADMIN"],
        ...notifPayload,
      });
    }

    return NextResponse.json(
      { ok: true, document: savedDoc },
      { status: existingDoc ? 200 : 201 }
    );
  } catch (error) {
    console.error("Document upload error:", error);
    return NextResponse.json(
      { error: "Unable to upload document right now. Please try again." },
      { status: 500 }
    );
  }
}
