import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getLiveSiteSettings } from "@/lib/site-settings-server";
import { prisma } from "@/lib/prisma";
import { InvoicePrintClient } from "@/components/dashboard/InvoicePrintClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Invoice | AusVisa Consultancy",
};

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const { paymentId } = await params;
  const [payment, settings] = await Promise.all([
    prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
        application: {
          select: {
            id: true,
            applicationCode: true,
            referenceCode: true,
            assignedConsultantId: true,
            visaType: { select: { title: true, subclass: true } },
          },
        },
      },
    }),
    getLiveSiteSettings(),
  ]);

  if (!payment || (payment.status !== "VERIFIED" && payment.status !== "PAID")) {
    notFound();
  }

  const allowed =
    session.role === "SUPER_ADMIN" ||
    (session.role === "CUSTOMER" && payment.userId === session.sub) ||
    (session.role === "CONSULTANT" &&
      payment.application?.assignedConsultantId === session.sub);

  if (!allowed) {
    notFound();
  }

  return (
    <InvoicePrintClient
      invoice={{
        invoiceNo: payment.invoiceNo || payment.id,
        agencyName: settings.agencyName,
        agencyPhone: settings.phone,
        agencyEmail: settings.email,
        agencyAddress: settings.address,
        customerName: payment.user.fullName,
        customerEmail: payment.user.email,
        customerPhone: payment.user.phone ?? "",
        applicationCode:
          payment.application?.applicationCode ||
          payment.application?.referenceCode ||
          "-",
        visaTitle: payment.application
          ? `${payment.application.visaType.title} (${payment.application.visaType.subclass})`
          : "Consultancy Service",
        amount: Number(payment.amount.toString()),
        method: payment.method,
        transactionId: payment.transactionId || "-",
        paidDate: payment.paidAt
          ? payment.paidAt.toLocaleDateString("en-AU")
          : payment.createdAt.toLocaleDateString("en-AU"),
        verifiedDate: payment.verifiedAt
          ? payment.verifiedAt.toLocaleDateString("en-AU")
          : payment.updatedAt.toLocaleDateString("en-AU"),
        backUrl:
          session.role === "CUSTOMER"
            ? payment.application
              ? `/dashboard/applications/${payment.application.id}`
              : "/dashboard/payments"
            : "/admin/payments",
      }}
    />
  );
}
