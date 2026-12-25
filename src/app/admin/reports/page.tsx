import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Reports & Export | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminReportsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const [apps, leadsByStatus, docsByStatus, visas] = await Promise.all([
    prisma.application.findMany({
      select: { status: true, visaTypeId: true, createdAt: true },
    }),
    prisma.lead.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.applicationDocument.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.visaType.findMany({ select: { id: true, title: true, subclass: true } }),
  ]);

  const visaMap = new Map(visas.map((v) => [v.id, `${v.title} (${v.subclass})`]));

  const byMonth = new Map<string, number>();
  const byVisa = new Map<string, number>();
  const byStatus = new Map<string, number>();

  for (const a of apps) {
    const ym = a.createdAt.toISOString().slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) ?? 0) + 1);
    byVisa.set(a.visaTypeId, (byVisa.get(a.visaTypeId) ?? 0) + 1);
    byStatus.set(a.status, (byStatus.get(a.status) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
            Reports &amp; CSV Export
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            Live breakdowns across applications, leads, and document reviews.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/reports/export?type=applications"
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            <Download className="h-3.5 w-3.5" /> Export Applications CSV
          </a>
          <a
            href="/api/admin/reports/export?type=leads"
            className={buttonClasses({ variant: "gold", size: "sm" })}
          >
            <Download className="h-3.5 w-3.5" /> Export Leads CSV
          </a>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applications by Month</CardTitle>
            <CardDescription>Total: {apps.length}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {byMonth.size === 0 ? (
              <p className="text-xs text-ink-600">No applications recorded.</p>
            ) : (
              Array.from(byMonth.entries()).map(([month, count]) => (
                <div key={month} className="flex justify-between">
                  <span className="font-mono text-xs text-navy-900">{month}</span>
                  <span className="font-semibold text-navy-900">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applications by Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {byStatus.size === 0 ? (
              <p className="text-xs text-ink-600">No applications recorded.</p>
            ) : (
              Array.from(byStatus.entries()).map(([status, count]) => (
                <div key={status} className="flex justify-between">
                  <span className="text-xs text-navy-900">{status}</span>
                  <span className="font-semibold text-navy-900">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applications by Visa Type</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {byVisa.size === 0 ? (
              <p className="text-xs text-ink-600">No applications recorded.</p>
            ) : (
              Array.from(byVisa.entries()).map(([visaId, count]) => (
                <div key={visaId} className="flex justify-between gap-2">
                  <span className="truncate text-xs text-navy-900">
                    {visaMap.get(visaId) || visaId}
                  </span>
                  <span className="font-semibold text-navy-900">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Lead Conversion &amp; Document Reviews
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                Leads by Status
              </p>
              {leadsByStatus.length === 0 ? (
                <p className="text-xs text-ink-600">No leads recorded.</p>
              ) : (
                leadsByStatus.map((row) => (
                  <div key={row.status} className="flex justify-between text-xs">
                    <span>{row.status}</span>
                    <span className="font-semibold">{row._count._all}</span>
                  </div>
                ))
              )}
            </div>
            <div className="space-y-1.5 border-t border-border-subtle pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                Document Review Counts
              </p>
              {docsByStatus.length === 0 ? (
                <p className="text-xs text-ink-600">No documents uploaded.</p>
              ) : (
                docsByStatus.map((row) => (
                  <div key={row.status} className="flex justify-between text-xs">
                    <span>{row.status}</span>
                    <span className="font-semibold">{row._count._all}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
