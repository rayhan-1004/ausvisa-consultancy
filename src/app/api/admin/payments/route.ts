import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";
import {
  computePaymentSummary,
  formatBdt,
  generateInvoiceNo,
  resolveTotalPayableBdt,
} from "@/lib/payment-provider";
import { notifyUser } from "@/lib/notifications";
import { sendPaymentVerifiedEmail } from "@/lib/mailer";

const recordCashSchema = z.object({
  applicationId: z.string().trim().min(1),
  amount: z.coerce.number().positive("Amount must be greater than 0.").max(5000000),
  method: z.enum(["CASH", "BKASH", "NAGAD", "BANK"]).default("CASH"),
  transactionId: z.string().trim().max(100).optional().or(z.literal("")),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  paidAt: z.string().trim().optional(),
});

export async function GET() {
  const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT"]);
  if (!auth.ok) return auth.response;

  const where =
    auth.session.role === "CONSULTANT"
      ? { application: { assignedConsultantId: auth.session.sub } }
      : {};

  const payments = await prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { fullName: true, email: true, phone: true } },
      application: {
        select: {
          id: true,
          applicationCode: true,
          referenceCode: true,
          visaType: { select: { title: true, subclass: true } },
        },
      },
    },
  });

  return NextResponse.json({
    payments: payments.map((p) => ({
      ...p,
      amount: Number(p.amount.toString()),
    })),
  });
}

export async function POST(request: Request) {
  try {
    // Only SUPER_ADMIN can record direct verified cash/manual payments
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = recordCashSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const app = await prisma.application.findUnique({
      where: { id: d.applicationId },
      include: {
        customer: { select: { id: true, fullName: true, email: true } },
        visaType: { select: { title: true, serviceChargeAmount: true } },
        payments: { select: { amount: true, status: true } },
      },
    });
    if (!app) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const totalPayable = resolveTotalPayableBdt(
      app.totalPayable,
      app.visaType.serviceChargeAmount
    );
    const summary = computePaymentSummary(totalPayable, app.payments);
    if (d.amount > summary.dueAmount) {
      return NextResponse.json(
        {
          error: `Amount (${formatBdt(d.amount)}) exceeds current due (${formatBdt(summary.dueAmount)}).`,
        },
        { status: 400 }
      );
    }

    const normalizedTrx = d.transactionId?.trim()
      ? d.transactionId.trim().toUpperCase()
      : null;

    if (normalizedTrx) {
      const dup = await prisma.payment.findUnique({
        where: { transactionId: normalizedTrx },
        select: { id: true },
      });
      if (dup) {
        return NextResponse.json(
          { error: "Duplicate Transaction ID." },
          { status: 409 }
        );
      }
    }

    const invoiceNo = generateInvoiceNo();
    const appCode = app.applicationCode || app.referenceCode;
    const now = new Date();
    const paidAt = d.paidAt ? new Date(d.paidAt) : now;

    const payment = await prisma.payment.create({
      data: {
        invoiceNo,
        applicationId: app.id,
        userId: app.customer.id,
        amount: d.amount,
        currency: "BDT",
        method: d.method,
        paymentMethod: d.method,
        description: `Service charge (${d.method}) for ${app.visaType.title} (${appCode})`,
        status: "VERIFIED",
        transactionId: normalizedTrx,
        note: d.note || "Recorded directly by admin",
        verifiedById: auth.session.sub,
        verifiedAt: now,
        paidAt: Number.isNaN(paidAt.getTime()) ? now : paidAt,
      },
    });

    await notifyUser({
      userId: app.customer.id,
      type: "PAYMENT",
      title: `Payment verified (${formatBdt(d.amount)})`,
      titleBn: `পেমেন্ট যাচাই সম্পন্ন (${formatBdt(d.amount)})`,
      message: `Your ${d.method} payment (${invoiceNo}) for ${appCode} has been recorded and verified.`,
      messageBn: `আবেদন ${appCode}-এর জন্য আপনার ${d.method} পেমেন্ট (${invoiceNo}) যাচাই ও সংরক্ষণ করা হয়েছে।`,
      linkUrl: `/dashboard/applications/${app.id}`,
    });

    await sendPaymentVerifiedEmail({
      to: app.customer.email,
      customerName: app.customer.fullName,
      invoiceNo,
      amountLabel: formatBdt(d.amount),
      applicationCode: appCode,
    });

    return NextResponse.json(
      {
        ok: true,
        payment: {
          ...payment,
          amount: Number(payment.amount.toString()),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin record payment error:", error);
    return NextResponse.json(
      { error: "Unable to record payment." },
      { status: 500 }
    );
  }
}
