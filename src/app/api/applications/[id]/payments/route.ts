import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import {
  computePaymentSummary,
  formatBdt,
  generateInvoiceNo,
  resolveTotalPayableBdt,
} from "@/lib/payment-provider";
import { notifyUsersByRoles } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const submitPaymentSchema = z.object({
  method: z.enum(["BKASH", "NAGAD", "BANK"]),
  amount: z.coerce
    .number()
    .positive("Payment amount must be greater than 0.")
    .max(5000000, "Amount exceeds maximum allowed."),
  transactionId: z
    .string()
    .trim()
    .min(4, "Please enter a valid Transaction ID / Reference (min 4 characters).")
    .max(100),
  paidAt: z.string().trim().min(8, "Please select the payment date."),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id: applicationId } = await context.params;
  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      visaType: { select: { serviceChargeAmount: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!app) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  const allowed =
    session.role === "SUPER_ADMIN" ||
    (session.role === "CUSTOMER" && app.customerId === session.sub) ||
    (session.role === "CONSULTANT" && app.assignedConsultantId === session.sub);

  if (!allowed) {
    return NextResponse.json(
      { error: "Forbidden: you cannot view payments for this application." },
      { status: 403 }
    );
  }

  const totalPayable = resolveTotalPayableBdt(
    app.totalPayable,
    app.visaType.serviceChargeAmount
  );
  const summary = computePaymentSummary(totalPayable, app.payments);

  return NextResponse.json({
    summary,
    payments: app.payments.map((pay) => ({
      id: pay.id,
      invoiceNo: pay.invoiceNo,
      amount: Number(pay.amount.toString()),
      currency: pay.currency,
      method: pay.method,
      transactionId: pay.transactionId,
      status: pay.status,
      rejectionReason: pay.rejectionReason,
      note: pay.note,
      paidAt: pay.paidAt ? pay.paidAt.toISOString() : null,
      verifiedAt: pay.verifiedAt ? pay.verifiedAt.toISOString() : null,
      createdAt: pay.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const ip = getClientIp(request);
    if (checkRateLimit(`payment:${ip}`, 10, 10 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            "Too many payment submissions. Please wait a few minutes and try again. / অনেকবার পেমেন্ট জমা দেওয়া হয়েছে, অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।",
        },
        { status: 429 }
      );
    }

    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Only customer accounts can submit manual payments here." },
        { status: 403 }
      );
    }

    const { id: applicationId } = await context.params;
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        visaType: { select: { title: true, serviceChargeAmount: true } },
        payments: { select: { amount: true, status: true } },
      },
    });

    if (!app) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (app.customerId !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden: you can only submit payments for your own application." },
        { status: 403 }
      );
    }
    if (app.status === "DRAFT") {
      return NextResponse.json(
        { error: "Please submit your application before submitting a payment." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = submitPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment details." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const paidAtDate = new Date(data.paidAt);
    if (Number.isNaN(paidAtDate.getTime())) {
      return NextResponse.json({ error: "Invalid payment date." }, { status: 400 });
    }

    const totalPayable = resolveTotalPayableBdt(
      app.totalPayable,
      app.visaType.serviceChargeAmount
    );
    const summary = computePaymentSummary(totalPayable, app.payments);

    if (data.amount > summary.submittableDue) {
      return NextResponse.json(
        {
          error: `Payment amount (${formatBdt(data.amount)}) exceeds remaining due (${formatBdt(summary.submittableDue)} including pending verifications).`,
        },
        { status: 400 }
      );
    }

    const normalizedTrxId = data.transactionId.toUpperCase();
    const duplicate = await prisma.payment.findUnique({
      where: { transactionId: normalizedTrxId },
      select: { id: true },
    });
    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "This Transaction ID has already been submitted. Please check your receipt and enter a unique Transaction ID.",
        },
        { status: 409 }
      );
    }

    const invoiceNo = generateInvoiceNo();
    const appCode = app.applicationCode || app.referenceCode;

    const payment = await prisma.payment.create({
      data: {
        invoiceNo,
        applicationId: app.id,
        userId: session.sub,
        amount: data.amount,
        currency: "BDT",
        method: data.method,
        paymentMethod: data.method,
        description: `Service charge installment for ${app.visaType.title} (${appCode})`,
        status: "PENDING_VERIFICATION",
        transactionId: normalizedTrxId,
        note: data.note || null,
        paidAt: paidAtDate,
      },
    });

    await notifyUsersByRoles({
      roles: ["SUPER_ADMIN"],
      type: "PAYMENT",
      title: `New payment submitted (${formatBdt(data.amount)})`,
      titleBn: `নতুন পেমেন্ট জমা হয়েছে (${formatBdt(data.amount)})`,
      message: `${session.fullName} submitted ${data.method} payment (${normalizedTrxId}) for ${appCode}.`,
      messageBn: `${session.fullName} আবেদন ${appCode}-এর জন্য ${data.method} পেমেন্ট (${normalizedTrxId}) জমা দিয়েছেন।`,
      linkUrl: "/admin/payments",
    });

    return NextResponse.json(
      {
        ok: true,
        payment: {
          id: payment.id,
          invoiceNo: payment.invoiceNo,
          amount: Number(payment.amount.toString()),
          method: payment.method,
          transactionId: payment.transactionId,
          status: payment.status,
          paidAt: payment.paidAt ? payment.paidAt.toISOString() : null,
          createdAt: payment.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submit payment error:", error);
    return NextResponse.json(
      { error: "Unable to submit payment right now." },
      { status: 500 }
    );
  }
}
