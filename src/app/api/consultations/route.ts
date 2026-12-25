import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  dhakaSlotToUtcDate,
  isValidConsultationDate,
  isValidTimeSlot,
} from "@/lib/consultation-slots";
import { isValidBangladeshMobile } from "@/lib/points-calculator";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getCurrentSession } from "@/lib/auth";
import { notifyUsersByRoles } from "@/lib/notifications";

const bookingSchema = z.object({
  type: z.enum(["OFFICE_VISIT", "ONLINE_CALL"]),
  visaTypeId: z.string().trim().optional().or(z.literal("")),
  bookingDate: z.string().trim(),
  timeSlot: z.string().trim(),
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidBangladeshMobile, {
      message:
        "Please enter a valid Bangladesh mobile number (e.g. 01712345678 or +8801712345678).",
    }),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  companyWebsite: z.string().max(200).optional().or(z.literal("")),
});

function generateBookingCode(dateStr: string): string {
  const compactDate = dateStr.replaceAll("-", "");
  const suffix = crypto.randomInt(1000, 9999);
  return `AVC-${compactDate}-${suffix}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") ?? "";

    const check = isValidConsultationDate(date);
    if (!check.valid) {
      return NextResponse.json(
        { error: check.reason || "Invalid date." },
        { status: 400 }
      );
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        bookingDate: date,
        status: { notIn: ["CANCELLED", "NO_SHOW"] },
      },
      select: { timeSlot: true },
    });

    const bookedSlots = appointments
      .map((a) => a.timeSlot)
      .filter((s): s is string => Boolean(s));

    return NextResponse.json({ date, bookedSlots });
  } catch (error) {
    console.error("Error fetching consultation slots:", error);
    return NextResponse.json(
      { error: "Unable to load slot availability." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (checkRateLimit(`consultation:${ip}`, 6, 10 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            "Too many booking attempts from this connection. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.companyWebsite && data.companyWebsite.trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const dateCheck = isValidConsultationDate(data.bookingDate);
    if (!dateCheck.valid) {
      return NextResponse.json(
        { error: dateCheck.reason || "Selected date is not available." },
        { status: 400 }
      );
    }

    if (!isValidTimeSlot(data.timeSlot)) {
      return NextResponse.json(
        { error: "Please select a valid consultation time slot." },
        { status: 400 }
      );
    }

    let validVisaTypeId: string | null = null;
    if (data.visaTypeId) {
      const found = await prisma.visaType.findUnique({
        where: { id: data.visaTypeId },
        select: { id: true },
      });
      validVisaTypeId = found?.id ?? null;
    }

    const session = await getCurrentSession();

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findFirst({
        where: {
          bookingDate: data.bookingDate,
          timeSlot: data.timeSlot,
          status: { notIn: ["CANCELLED", "NO_SHOW"] },
        },
        select: { id: true },
      });

      if (existing) {
        return { conflict: true as const };
      }

      const bookingCode = generateBookingCode(data.bookingDate);
      const scheduledAt = dhakaSlotToUtcDate(data.bookingDate, data.timeSlot);

      const appointment = await tx.appointment.create({
        data: {
          bookingCode,
          customerId: session?.sub ?? null,
          visaTypeId: validVisaTypeId,
          guestName: data.fullName,
          guestEmail: data.email.toLowerCase(),
          guestPhone: data.phone,
          scheduledAt,
          bookingDate: data.bookingDate,
          timeSlot: data.timeSlot,
          durationMins: 30,
          type: data.type,
          mode: data.type === "OFFICE_VISIT" ? "IN_OFFICE" : "ONLINE",
          status: "SCHEDULED",
          notes: data.message || null,
        },
        select: {
          id: true,
          bookingCode: true,
          bookingDate: true,
          timeSlot: true,
          type: true,
          status: true,
        },
      });

      const lead = await tx.lead.create({
        data: {
          fullName: data.fullName,
          phone: data.phone,
          email: data.email.toLowerCase(),
          visaTypeId: validVisaTypeId,
          source: "CONSULTATION_BOOKING",
          message: `Consultation booked (${bookingCode}) on ${data.bookingDate} at ${data.timeSlot} (${data.type}). ${data.message || ""}`.trim(),
          status: "NEW",
        },
        select: { id: true },
      });

      return { conflict: false as const, appointment, leadId: lead.id };
    });

    if (result.conflict) {
      return NextResponse.json(
        {
          error:
            "That date and time slot has already been booked. Please choose another available slot.",
        },
        { status: 409 }
      );
    }

    await notifyUsersByRoles({
      roles: ["SUPER_ADMIN", "STAFF"],
      type: "APPOINTMENT",
      title: `New consultation booked (${result.appointment.bookingCode})`,
      titleBn: `নতুন পরামর্শ বুকিং (${result.appointment.bookingCode})`,
      message: `${data.fullName} booked ${data.type} on ${data.bookingDate} at ${data.timeSlot} (BST).`,
      messageBn: `${data.fullName} ${data.bookingDate} তারিখ ${data.timeSlot} টায় পরামর্শ বুক করেছেন।`,
      linkUrl: "/admin/appointments",
    });

    return NextResponse.json(
      {
        ok: true,
        appointment: result.appointment,
        leadId: result.leadId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Consultation booking error:", error);
    return NextResponse.json(
      { error: "Unable to complete your booking right now. Please try again." },
      { status: 500 }
    );
  }
}
