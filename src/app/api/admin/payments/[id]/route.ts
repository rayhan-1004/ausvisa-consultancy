import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";
import { formatBdt } from "@/lib/payment-provider";
import { notifyUser } from "@/lib/notifications";
import { sendPaymentVerifiedEmail } from "@/lib/mailer";

const patchPaymentSchema = z.object({
  action: z.enum(["VERIFY", "REJECT", "REFUND"]),
  rejectionReason: z.string().trim().max(500).optional(),
  note: z.string().trim().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Only SUPER_ADMIN can verify, reject, or refund payments (CONSULTANT/STAFF -> 403)
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment action." }, { status: 400 });
    }

    const existing = await prisma.payment.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        application: {
          select: { id: true, applicationCode: true, referenceCode: true },
        },
      },
    });
    if (!existing) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    const appCode =
      existing.application?.applicationCode ||
      existing.application?.referenceCode ||
      "Application";
    const appLink = existing.application
      ? `/dashboard/applications/${existing.application.id}`
      : "/dashboard/payments";
    const amtLabel = formatBdt(Number(existing.amount.toString()));

    if (parsed.data.action === "VERIFY") {
      if (existing.status !== "PENDING_VERIFICATION" && existing.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending payments can be verified." },
          { status: 400 }
        );
      }

      const updated = await prisma.payment.update({
        where: { id },
        data: {
          status: "VERIFIED",
          rejectionReason: null,
          verifiedById: auth.session.sub,
          verifiedAt: new Date(),
          ...(parsed.data.note ? { note: parsed.data.note } : {}),
        },
      });

      await notifyUser({
        userId: existing.user.id,
        type: "PAYMENT",
        title: `Payment verified (${amtLabel})`,
        titleBn: `পেমেন্ট যাচাই হয়েছে (${amtLabel})`,
        message: `Your payment (${existing.invoiceNo || existing.id}) for ${appCode} is verified. Invoice is ready.`,
        messageBn: `আবেদন ${appCode}-এর জন্য আপনার পেমেন্ট (${existing.invoiceNo || existing.id}) যাচাই হয়েছে। ইনভয়েস প্রস্তুত।`,
        linkUrl: appLink,
      });

      await sendPaymentVerifiedEmail({
        to: existing.user.email,
        customerName: existing.user.fullName,
        invoiceNo: existing.invoiceNo || existing.id,
        amountLabel: amtLabel,
        applicationCode: appCode,
      });

      return NextResponse.json({
        ok: true,
        payment: { ...updated, amount: Number(updated.amount.toString()) },
      });
    }

    if (parsed.data.action === "REJECT") {
      if (!parsed.data.rejectionReason || parsed.data.rejectionReason.length < 3) {
        return NextResponse.json(
          { error: "Please provide a rejection reason." },
          { status: 400 }
        );
      }

      const updated = await prisma.payment.update({
        where: { id },
        data: {
          status: "REJECTED",
          rejectionReason: parsed.data.rejectionReason,
          verifiedById: auth.session.sub,
          verifiedAt: new Date(),
        },
      });

      await notifyUser({
        userId: existing.user.id,
        type: "PAYMENT",
        title: `Payment rejected (${amtLabel})`,
        titleBn: `পেমেন্ট প্রত্যাখ্যাত (${amtLabel})`,
        message: `Your payment for ${appCode} was rejected: ${parsed.data.rejectionReason}`,
        messageBn: `আবেদন ${appCode}-এর পেমেন্ট প্রত্যাখ্যাত হয়েছে: ${parsed.data.rejectionReason}`,
        linkUrl: appLink,
      });

      return NextResponse.json({
        ok: true,
        payment: { ...updated, amount: Number(updated.amount.toString()) },
      });
    }

    // REFUND
    if (existing.status !== "VERIFIED" && existing.status !== "PAID") {
      return NextResponse.json(
        { error: "Only verified payments can be refunded." },
        { status: 400 }
      );
    }

    const updated = await prisma.payment.update({
      where: { id },
      data: {
        status: "REFUNDED",
        note: parsed.data.note
          ? `${existing.note ? `${existing.note} | ` : ""}Refund: ${parsed.data.note}`
          : existing.note || "Refunded by admin",
      },
    });

    await notifyUser({
      userId: existing.user.id,
      type: "PAYMENT",
      title: `Payment refunded (${amtLabel})`,
      titleBn: `পেমেন্ট রিফান্ড হয়েছে (${amtLabel})`,
      message: `Your payment (${existing.invoiceNo || existing.id}) for ${appCode} has been marked refunded.`,
      messageBn: `আবেদন ${appCode}-এর পেমেন্ট (${existing.invoiceNo || existing.id}) রিফান্ড হিসেবে নথিভুক্ত হয়েছে।`,
      linkUrl: appLink,
    });

    return NextResponse.json({
      ok: true,
      payment: { ...updated, amount: Number(updated.amount.toString()) },
    });
  } catch (error) {
    console.error("Admin patch payment error:", error);
    return NextResponse.json(
      { error: "Unable to update payment." },
      { status: 500 }
    );
  }
}
