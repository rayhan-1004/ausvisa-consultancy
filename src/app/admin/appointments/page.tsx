import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { prisma } from "@/lib/prisma";
import { getAvailableConsultationDates } from "@/lib/consultation-slots";
import { AdminAppointmentsClient } from "@/components/admin/AdminAppointmentsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Appointments | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminAppointmentsPage() {
  const [appointments, availableDates] = await Promise.all([
    prisma.appointment.findMany({
      orderBy: { scheduledAt: "desc" },
      include: { visaType: { select: { title: true, subclass: true } } },
    }),
    Promise.resolve(getAvailableConsultationDates()),
  ]);

  return (
    <AdminAppointmentsClient
      availableDates={availableDates}
      appointments={appointments.map((a) => ({
        id: a.id,
        bookingCode: a.bookingCode,
        guestName: a.guestName,
        guestEmail: a.guestEmail,
        guestPhone: a.guestPhone,
        bookingDate: a.bookingDate,
        timeSlot: a.timeSlot,
        type: a.type,
        status: a.status,
        scheduledAt: a.scheduledAt.toISOString(),
        visaLabel: a.visaType
          ? `${a.visaType.title} (${a.visaType.subclass})`
          : null,
      }))}
    />
  );
}
