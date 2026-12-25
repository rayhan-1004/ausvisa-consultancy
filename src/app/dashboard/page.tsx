import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CustomerDashboardClient } from "@/components/dashboard/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Client Dashboard | ${siteSettings.agencyName}`,
};

export default async function CustomerDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?next=/dashboard");
  }
  if (isAdminRole(session.role)) {
    redirect("/admin");
  }

  const [user, applications, appointments] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.sub },
      select: { fullName: true, email: true },
    }),
    prisma.application.findMany({
      where: { customerId: session.sub },
      orderBy: { updatedAt: "desc" },
      include: {
        visaType: {
          select: {
            slug: true,
            subclass: true,
            title: true,
            titleBn: true,
            documentRequirements: {
              where: { isMandatory: true },
              select: { id: true },
            },
          },
        },
        documents: {
          select: { requirementId: true },
        },
      },
    }),
    prisma.appointment.findMany({
      where: {
        OR: [
          { customerId: session.sub },
          { guestEmail: { equals: session.email, mode: "insensitive" } },
        ],
      },
      orderBy: { scheduledAt: "desc" },
      include: {
        visaType: { select: { title: true, subclass: true } },
      },
    }),
  ]);

  const displayName = user?.fullName || session.fullName;
  const displayEmail = user?.email || session.email;

  return (
    <DashboardShell userName={displayName} userEmail={displayEmail}>
      <CustomerDashboardClient
        userName={displayName}
        applications={applications.map((a) => {
          const reqIds = new Set(a.visaType.documentRequirements.map((r) => r.id));
          const uploadedRequired = a.documents.filter(
            (d) => d.requirementId && reqIds.has(d.requirementId)
          ).length;
          return {
            id: a.id,
            referenceCode: a.referenceCode,
            applicationCode: a.applicationCode,
            status: a.status,
            currentStep: a.currentStep,
            createdAt: a.createdAt.toISOString(),
            updatedAt: a.updatedAt.toISOString(),
            submittedAt: a.submittedAt ? a.submittedAt.toISOString() : null,
            documentsUploaded: uploadedRequired,
            documentsRequired: reqIds.size,
            visaType: {
              slug: a.visaType.slug,
              subclass: a.visaType.subclass,
              title: a.visaType.title,
              titleBn: a.visaType.titleBn,
            },
          };
        })}
        appointments={appointments.map((appt) => ({
          id: appt.id,
          bookingCode: appt.bookingCode,
          bookingDate: appt.bookingDate,
          timeSlot: appt.timeSlot,
          type: appt.type,
          status: appt.status,
          scheduledAt: appt.scheduledAt.toISOString(),
          visaTitle: appt.visaType
            ? `${appt.visaType.title} (${appt.visaType.subclass})`
            : null,
        }))}
      />
    </DashboardShell>
  );
}
