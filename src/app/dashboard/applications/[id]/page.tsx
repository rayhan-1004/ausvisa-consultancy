import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ApplicationFormData } from "@/lib/application-schema";
import { resolveTotalPayableBdt } from "@/lib/payment-provider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ApplicationDetailClient } from "@/components/dashboard/ApplicationDetailClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Application Details | ${siteSettings.agencyName}`,
};

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (isAdminRole(session.role)) {
    redirect("/admin");
  }

  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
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
      statusHistory: {
        orderBy: { createdAt: "asc" },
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
        },
      },
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  // Security rule: never leak another customer's application data
  if (!application || application.customerId !== session.sub) {
    notFound();
  }

  return (
    <DashboardShell userName={session.fullName} userEmail={session.email}>
      <ApplicationDetailClient
        application={{
          id: application.id,
          referenceCode: application.referenceCode,
          applicationCode: application.applicationCode,
          status: application.status,
          submittedAt: application.submittedAt
            ? application.submittedAt.toISOString()
            : null,
          createdAt: application.createdAt.toISOString(),
          formData:
            (application.formData as Partial<ApplicationFormData> | null) ?? {},
          visaType: {
            slug: application.visaType.slug,
            subclass: application.visaType.subclass,
            title: application.visaType.title,
            titleBn: application.visaType.titleBn,
            documentRequirements: application.visaType.documentRequirements,
          },
          statusHistory: application.statusHistory.map((h) => ({
            id: h.id,
            fromStatus: h.fromStatus,
            toStatus: h.toStatus,
            note: h.note,
            createdAt: h.createdAt.toISOString(),
          })),
          documents: application.documents.map((d) => ({
            id: d.id,
            requirementId: d.requirementId,
            documentName: d.documentName,
            originalName: d.originalName,
            mimeType: d.mimeType,
            sizeBytes: d.sizeBytes,
            status: d.status,
            rejectionReason: d.rejectionReason,
            uploadedAt: d.uploadedAt ? d.uploadedAt.toISOString() : null,
          })),
          totalPayable: resolveTotalPayableBdt(
            application.totalPayable,
            application.visaType.serviceChargeAmount
          ),
          paymentNote: application.paymentNote,
          payments: application.payments.map((pay) => ({
            id: pay.id,
            invoiceNo: pay.invoiceNo,
            amount: Number(pay.amount.toString()),
            method: pay.method,
            transactionId: pay.transactionId,
            status: pay.status,
            rejectionReason: pay.rejectionReason,
            note: pay.note,
            paidAt: pay.paidAt ? pay.paidAt.toISOString() : null,
            createdAt: pay.createdAt.toISOString(),
          })),
        }}
      />
    </DashboardShell>
  );
}
