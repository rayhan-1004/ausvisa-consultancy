import type { Metadata } from "next";
import { siteSettings } from "@/config/site-settings";
import { prisma } from "@/lib/prisma";
import { AdminLeadsClient } from "@/components/admin/AdminLeadsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Leads CRM | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminLeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { visaType: { select: { title: true, subclass: true } } },
  });

  return (
    <AdminLeadsClient
      leads={leads.map((l) => ({
        id: l.id,
        source: l.source,
        fullName: l.fullName,
        phone: l.phone,
        email: l.email,
        visaLabel: l.visaType
          ? `${l.visaType.title} (${l.visaType.subclass})`
          : null,
        pointsScore: l.pointsScore,
        status: l.status,
        notes: l.notes,
        followUpDate: l.followUpDate
          ? l.followUpDate.toISOString().slice(0, 10)
          : null,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
