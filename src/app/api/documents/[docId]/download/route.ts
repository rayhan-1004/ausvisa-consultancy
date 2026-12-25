import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import {
  readDocument,
  sanitizeDownloadFilename,
} from "@/lib/document-storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ docId: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { docId } = await context.params;
    const doc = await prisma.applicationDocument.findUnique({
      where: { id: docId },
      select: {
        id: true,
        originalName: true,
        storedName: true,
        mimeType: true,
        application: {
          select: { customerId: true },
        },
      },
    });

    if (!doc || !doc.storedName) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 }
      );
    }

    const isOwner = doc.application.customerId === session.sub;
    const isStaff = isAdminRole(session.role);
    if (!isOwner && !isStaff) {
      return NextResponse.json(
        { error: "Forbidden: you do not have access to this document." },
        { status: 403 }
      );
    }

    const bytes = await readDocument(doc.storedName);
    const { searchParams } = new URL(request.url);
    const forceAttachment = searchParams.get("download") === "1";
    const safeFilename = sanitizeDownloadFilename(
      doc.originalName || "document"
    );

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `${forceAttachment ? "attachment" : "inline"}; filename="${safeFilename}"`,
        "Content-Length": String(bytes.length),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Download document error:", error);
    return NextResponse.json(
      { error: "Unable to retrieve document." },
      { status: 500 }
    );
  }
}
