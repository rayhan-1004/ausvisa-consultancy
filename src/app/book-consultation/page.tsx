import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { prisma } from "@/lib/prisma";
import { getAvailableConsultationDates } from "@/lib/consultation-slots";
import { BookConsultationClient } from "@/components/consultation/BookConsultationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Book a Consultation | ${siteSettings.agencyName}`,
  description:
    "Schedule an office visit or online Australian visa consultation (Asia/Dhaka slots, closed Fridays) with instant booking confirmation.",
  openGraph: {
    title: `Book a Consultation | ${siteSettings.agencyName}`,
    description:
      "Reserve an office visit or online consultation slot for Australian Student, Skilled, Work, Visitor, or Family visas.",
    type: "website",
  },
};

export default async function BookConsultationPage() {
  const availableDates = getAvailableConsultationDates();
  const firstDate = availableDates[0]?.dateStr;

  const [visaOptions, initialAppointments] = await Promise.all([
    prisma.visaType.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        subclass: true,
        title: true,
        titleBn: true,
      },
    }),
    firstDate
      ? prisma.appointment.findMany({
          where: {
            bookingDate: firstDate,
            status: { notIn: ["CANCELLED", "NO_SHOW"] },
          },
          select: { timeSlot: true },
        })
      : Promise.resolve([]),
  ]);

  const initialBookedSlots = initialAppointments
    .map((a) => a.timeSlot)
    .filter((s): s is string => Boolean(s));

  return (
    <BookConsultationClient
      visaOptions={visaOptions}
      availableDates={availableDates}
      initialBookedSlots={initialBookedSlots}
    />
  );
}
