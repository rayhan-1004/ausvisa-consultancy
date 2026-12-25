import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { canConsultantOrAdminAccessApplication } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import type { ApplicationFormData } from "@/lib/application-schema";
import { resolveTotalPayableBdt } from "@/lib/payment-provider";
import { AdminApplicationDetailClient } from "@/components/admin/AdminApplicationDetailClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Application Detail | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  // STAFF cannot access applications
  if (session.role !== "SUPER_ADMIN" && session.role !== "CONSULTANT") {
    notFound();
  }

  const { id } = await params;
  const [application, consultants] = await Promise.all([
    prisma.application.findUnique({
      where: { id },
      include: {
        customer: { select: { fullName: true, email: true, phone: true } },
        visaType: {
          include: {
            documentRequirements: {
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                name: true,
                description: true,
                isMandatory: true,
              },
            },
          },
        },
        documents: {
          select: {
            id: true,
            requirementId: true,
            originalName: true,
            sizeBytes: true,
            status: true,
            rejectionReason: true,
            uploadedAt: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
          include: { changedBy: { select: { fullName: true } } },
        },
        notes: {
          orderBy: { createdAt: "desc" },
          include: { author: { select: { fullName: true } } },
        },
      },
    }),
    prisma.user.findMany({
      where: { role: { in: ["CONSULTANT", "SUPER_ADMIN"] }, isActive: true },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true },
    }),
  ]);

  if (
    !application ||
    !canConsultantOrAdminAccessApplication(
      session,
      application.assignedConsultantId
    )
  ) {
    notFound();
  }

  return (
    <AdminApplicationDetailClient
      isSuperAdmin={session.role === "SUPER_ADMIN"}
      consultants={consultants}
      application={{
        id: application.id,
        code: application.applicationCode || application.referenceCode,
        status: application.status,
        assignedConsultantId: application.assignedConsultantId,
        totalPayable: resolveTotalPayableBdt(
          application.totalPayable,
          application.visaType.serviceChargeAmount
        ),
        paymentNote: application.paymentNote,
        submittedAt: application.submittedAt
          ? application.submittedAt.toISOString()
          : null,
        createdAt: application.createdAt.toISOString(),
        formData:
          (application.formData as Partial<ApplicationFormData> | null) ?? {},
        customer: application.customer,
        visaType: {
          title: application.visaType.title,
          subclass: application.visaType.subclass,
          documentRequirements: application.visaType.documentRequirements,
        },
        documents: application.documents.map((d) => ({
          ...d,
          uploadedAt: d.uploadedAt ? d.uploadedAt.toISOString() : null,
        })),
        statusHistory: application.statusHistory.map((h) => ({
          id: h.id,
          toStatus: h.toStatus,
          note: h.note,
          createdAt: h.createdAt.toISOString(),
          changedByName: h.changedBy?.fullName ?? null,
        })),
        notes: application.notes.map((n) => ({
          id: n.id,
          content: n.content,
          createdAt: n.createdAt.toISOString(),
          authorName: n.author?.fullName ?? null,
        })),
      }}
    />
  );
}
