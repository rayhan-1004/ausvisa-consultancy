import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { deleteDocument } from "@/lib/document-storage";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; docId: string }> }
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
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { id: applicationId, docId } = await context.params;
    const doc = await prisma.applicationDocument.findUnique({
      where: { id: docId },
      select: {
        id: true,
        applicationId: true,
        storedName: true,
        status: true,
        application: {
          select: { customerId: true },
        },
      },
    });

    if (!doc || doc.applicationId !== applicationId) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 }
      );
    }

    if (doc.application.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only delete your own documents." },
        { status: 403 }
      );
    }

    if (doc.status !== "PENDING" && doc.status !== "REJECTED") {
      return NextResponse.json(
        {
          error:
            "Approved documents cannot be deleted. Contact your consultant if a change is needed.",
        },
        { status: 400 }
      );
    }

    await prisma.applicationDocument.delete({ where: { id: doc.id } });

    if (doc.storedName) {
      await deleteDocument(doc.storedName).catch((err) => {
        console.error("Failed to remove deleted document file:", err);
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete document error:", error);
    return NextResponse.json(
      { error: "Unable to delete document right now." },
      { status: 500 }
    );
  }
}
