import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";
import {
  dhakaSlotToUtcDate,
  isValidConsultationDate,
  isValidTimeSlot,
} from "@/lib/consultation-slots";
import { notifyUser } from "@/lib/notifications";

const apptPatchSchema = z.object({
  action: z.enum(["CONFIRM", "CANCEL", "RESCHEDULE"]),
  bookingDate: z.string().trim().optional(),
  timeSlot: z.string().trim().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT", "STAFF"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = apptPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid appointment update." },
        { status: 400 }
      );
    }

    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }

    if (parsed.data.action === "CONFIRM") {
      const updated = await prisma.appointment.update({
        where: { id },
        data: { status: "CONFIRMED" },
      });
      if (existing.customerId) {
        await notifyUser({
          userId: existing.customerId,
          type: "APPOINTMENT",
          title: `Consultation confirmed (${existing.bookingCode || "Booking"})`,
          titleBn: `পরামর্শ নিশ্চিত হয়েছে (${existing.bookingCode || "বুকিং"})`,
          message: `Your consultation on ${existing.bookingDate || ""} at ${existing.timeSlot || ""} has been confirmed.`,
          messageBn: `${existing.bookingDate || ""} তারিখ ${existing.timeSlot || ""} টার পরামর্শ নিশ্চিত করা হয়েছে।`,
          linkUrl: "/dashboard#appointments",
        });
      }
      return NextResponse.json({ ok: true, appointment: updated });
    }

    if (parsed.data.action === "CANCEL") {
      const updated = await prisma.appointment.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
      if (existing.customerId) {
        await notifyUser({
          userId: existing.customerId,
          type: "APPOINTMENT",
          title: `Consultation cancelled (${existing.bookingCode || "Booking"})`,
          titleBn: `পরামর্শ বাতিল হয়েছে (${existing.bookingCode || "বুকিং"})`,
          message: `Your consultation on ${existing.bookingDate || ""} at ${existing.timeSlot || ""} has been cancelled.`,
          messageBn: `${existing.bookingDate || ""} তারিখ ${existing.timeSlot || ""} টার পরামর্শ বাতিল করা হয়েছে।`,
          linkUrl: "/dashboard#appointments",
        });
      }
      return NextResponse.json({ ok: true, appointment: updated });
    }

    // RESCHEDULE with double-booking protection
    const newDate = parsed.data.bookingDate ?? "";
    const newSlot = parsed.data.timeSlot ?? "";
    const dateCheck = isValidConsultationDate(newDate);
    if (!dateCheck.valid) {
      return NextResponse.json(
        { error: dateCheck.reason || "Invalid date." },
        { status: 400 }
      );
    }
    if (!isValidTimeSlot(newSlot)) {
      return NextResponse.json(
        { error: "Invalid consultation time slot." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const conflict = await tx.appointment.findFirst({
        where: {
          id: { not: id },
          bookingDate: newDate,
          timeSlot: newSlot,
          status: { notIn: ["CANCELLED", "NO_SHOW"] },
        },
        select: { id: true },
      });

      if (conflict) {
        return { conflict: true as const };
      }

      const appointment = await tx.appointment.update({
        where: { id },
        data: {
          bookingDate: newDate,
          timeSlot: newSlot,
          scheduledAt: dhakaSlotToUtcDate(newDate, newSlot),
          status: "RESCHEDULED",
          ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        },
      });

      return { conflict: false as const, appointment };
    });

    if (result.conflict) {
      return NextResponse.json(
        {
          error:
            "That date and time slot is already booked. Please choose another available slot.",
        },
        { status: 409 }
      );
    }

    if (existing.customerId) {
      await notifyUser({
        userId: existing.customerId,
        type: "APPOINTMENT",
        title: `Consultation rescheduled (${existing.bookingCode || "Booking"})`,
        titleBn: `পরামর্শের সময় পরিবর্তিত হয়েছে (${existing.bookingCode || "বুকিং"})`,
        message: `Your consultation has been rescheduled to ${newDate} at ${newSlot} (BST).`,
        messageBn: `আপনার পরামর্শ ${newDate} তারিখ ${newSlot} টায় পুনর্নির্ধারণ করা হয়েছে।`,
        linkUrl: "/dashboard#appointments",
      });
    }

    return NextResponse.json({ ok: true, appointment: result.appointment });
  } catch (error) {
    console.error("Update appointment error:", error);
    return NextResponse.json(
      { error: "Unable to update appointment." },
      { status: 500 }
    );
  }
}
