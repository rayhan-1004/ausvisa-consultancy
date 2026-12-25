import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminApplicationsClient } from "@/components/admin/AdminApplicationsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Applications | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminApplicationsPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  // STAFF has no application access
  if (session.role !== "SUPER_ADMIN" && session.role !== "CONSULTANT") {
    redirect("/admin");
  }

  const where =
    session.role === "CONSULTANT"
      ? { assignedConsultantId: session.sub }
      : {};

  const [applications, visas, consultants] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        customer: { select: { fullName: true, email: true, phone: true } },
        assignedConsultant: { select: { id: true, fullName: true } },
        visaType: { select: { id: true, title: true, subclass: true } },
        _count: { select: { documents: true } },
      },
    }),
    prisma.visaType.findMany({
      orderBy: { displayOrder: "asc" },
      select: { id: true, title: true, subclass: true },
    }),
    prisma.user.findMany({
      where: { role: { in: ["CONSULTANT", "SUPER_ADMIN"] }, isActive: true },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true },
    }),
  ]);

  return (
    <AdminApplicationsClient
      isSuperAdmin={session.role === "SUPER_ADMIN"}
      visas={visas.map((v) => ({ id: v.id, label: `${v.title} (${v.subclass})` }))}
      consultants={consultants.map((c) => ({ id: c.id, name: c.fullName }))}
      applications={applications.map((a) => ({
        id: a.id,
        code: a.applicationCode || a.referenceCode,
        status: a.status,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
        customerName: a.customer.fullName,
        customerEmail: a.customer.email,
        customerPhone: a.customer.phone ?? "",
        visaTypeId: a.visaType.id,
        visaLabel: `${a.visaType.title} (${a.visaType.subclass})`,
        assignedConsultantId: a.assignedConsultant?.id ?? null,
        assignedConsultantName: a.assignedConsultant?.fullName ?? null,
        docCount: a._count.documents,
      }))}
    />
  );
}
