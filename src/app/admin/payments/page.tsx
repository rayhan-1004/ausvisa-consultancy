import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  computePaymentSummary,
  resolveTotalPayableBdt,
} from "@/lib/payment-provider";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Payments | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminPaymentsPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  // STAFF has no payment access
  if (session.role !== "SUPER_ADMIN" && session.role !== "CONSULTANT") {
    notFound();
  }

  const appWhere =
    session.role === "CONSULTANT"
      ? { assignedConsultantId: session.sub, status: { not: "DRAFT" as const } }
      : { status: { not: "DRAFT" as const } };

  const payWhere =
    session.role === "CONSULTANT"
      ? { application: { assignedConsultantId: session.sub } }
      : {};

  const [applications, payments] = await Promise.all([
    prisma.application.findMany({
      where: appWhere,
      include: {
        customer: { select: { fullName: true } },
        visaType: { select: { title: true, subclass: true, serviceChargeAmount: true } },
        payments: { select: { amount: true, status: true } },
      },
    }),
    prisma.payment.findMany({
      where: payWhere,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true } },
        application: {
          select: {
            id: true,
            applicationCode: true,
            referenceCode: true,
            visaType: { select: { title: true, subclass: true } },
          },
        },
      },
    }),
  ]);

  let totalVerified = 0;
  let pendingAmount = 0;
  let pendingCount = 0;
  for (const p of payments) {
    const amt = Number(p.amount.toString());
    if (p.status === "VERIFIED" || p.status === "PAID") totalVerified += amt;
    if (p.status === "PENDING_VERIFICATION" || p.status === "PENDING") {
      pendingAmount += amt;
      pendingCount += 1;
    }
  }

  let totalDue = 0;
  const dueList = [];
  for (const app of applications) {
    const payable = resolveTotalPayableBdt(
      app.totalPayable,
      app.visaType.serviceChargeAmount
    );
    const s = computePaymentSummary(payable, app.payments);
    totalDue += s.dueAmount;
    if (s.dueAmount > 0) {
      dueList.push({
        applicationId: app.id,
        code: app.applicationCode || app.referenceCode,
        customerName: app.customer.fullName,
        visaLabel: `${app.visaType.title} (${app.visaType.subclass})`,
        payable: s.totalPayable,
        paid: s.verifiedPaid,
        due: s.dueAmount,
      });
    }
  }

  return (
    <AdminPaymentsClient
      isSuperAdmin={session.role === "SUPER_ADMIN"}
      totalVerified={totalVerified}
      pendingAmount={pendingAmount}
      pendingCount={pendingCount}
      totalDue={totalDue}
      dueList={dueList}
      payments={payments.map((p) => ({
        id: p.id,
        invoiceNo: p.invoiceNo,
        amount: Number(p.amount.toString()),
        method: p.method,
        transactionId: p.transactionId,
        status: p.status,
        rejectionReason: p.rejectionReason,
        note: p.note,
        paidAt: p.paidAt ? p.paidAt.toISOString() : null,
        createdAt: p.createdAt.toISOString(),
        customerName: p.user.fullName,
        customerEmail: p.user.email,
        applicationId: p.application?.id ?? null,
        applicationCode:
          p.application?.applicationCode || p.application?.referenceCode || null,
        visaLabel: p.application
          ? `${p.application.visaType.title} (${p.application.visaType.subclass})`
          : null,
      }))}
    />
  );
}
