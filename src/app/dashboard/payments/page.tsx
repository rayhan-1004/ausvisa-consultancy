import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  computePaymentSummary,
  resolveTotalPayableBdt,
} from "@/lib/payment-provider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CustomerPaymentsListClient } from "@/components/dashboard/CustomerPaymentsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `My Payments | ${siteSettings.agencyName}`,
};

export default async function CustomerPaymentsPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/dashboard/payments");
  if (isAdminRole(session.role)) redirect("/admin/payments");

  const [applications, payments] = await Promise.all([
    prisma.application.findMany({
      where: { customerId: session.sub, status: { not: "DRAFT" } },
      include: {
        visaType: { select: { serviceChargeAmount: true } },
        payments: { select: { amount: true, status: true } },
      },
    }),
    prisma.payment.findMany({
      where: { userId: session.sub },
      orderBy: { createdAt: "desc" },
      include: {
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

  let totalPayable = 0;
  let totalVerified = 0;
  let totalDue = 0;
  for (const app of applications) {
    const payable = resolveTotalPayableBdt(
      app.totalPayable,
      app.visaType.serviceChargeAmount
    );
    const s = computePaymentSummary(payable, app.payments);
    totalPayable += s.totalPayable;
    totalVerified += s.verifiedPaid;
    totalDue += s.dueAmount;
  }

  return (
    <DashboardShell userName={session.fullName} userEmail={session.email}>
      <CustomerPaymentsListClient
        totalPayable={totalPayable}
        totalVerified={totalVerified}
        totalDue={totalDue}
        payments={payments.map((p) => ({
          id: p.id,
          invoiceNo: p.invoiceNo,
          amount: Number(p.amount.toString()),
          method: p.method,
          transactionId: p.transactionId,
          status: p.status,
          rejectionReason: p.rejectionReason,
          paidAt: p.paidAt ? p.paidAt.toISOString() : null,
          applicationId: p.application?.id ?? null,
          applicationCode:
            p.application?.applicationCode || p.application?.referenceCode || null,
          visaTitle: p.application
            ? `${p.application.visaType.title} (${p.application.visaType.subclass})`
            : null,
        }))}
      />
    </DashboardShell>
  );
}
