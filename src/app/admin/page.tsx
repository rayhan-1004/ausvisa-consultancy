import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatApplicationStatus } from "@/lib/application-schema";
import { Badge } from "@/components/ui/Badge";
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
  title: `Admin Dashboard | ${siteSettings.agencyName}`,
};

export default async function AdminDashboardPage() {
  const session = await getCurrentSession();
  if (!session || !isAdminRole(session.role)) {
    redirect("/login");
  }

  const canSeeApps =
    session.role === "SUPER_ADMIN" || session.role === "CONSULTANT";
  const appScope =
    session.role === "CONSULTANT" ? { assignedConsultantId: session.sub } : {};

  const [
    totalApps,
    newApps,
    pendingDocs,
    newLeads,
    upcomingAppts,
    appsByStatus,
    appsByVisaRaw,
    recentApps,
    recentLeads,
  ] = await Promise.all([
    canSeeApps ? prisma.application.count({ where: appScope }) : Promise.resolve(0),
    canSeeApps
      ? prisma.application.count({ where: { ...appScope, status: "NEW" } })
      : Promise.resolve(0),
    canSeeApps
      ? prisma.applicationDocument.count({
          where: {
            status: "PENDING",
            ...(session.role === "CONSULTANT"
              ? { application: { assignedConsultantId: session.sub } }
              : {}),
          },
        })
      : Promise.resolve(0),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.appointment.count({
      where: {
        status: { in: ["SCHEDULED", "CONFIRMED", "RESCHEDULED", "PENDING"] },
        scheduledAt: { gte: new Date() },
      },
    }),
    canSeeApps
      ? prisma.application.groupBy({
          by: ["status"],
          where: appScope,
          _count: { _all: true },
        })
      : Promise.resolve([]),
    canSeeApps
      ? prisma.application.groupBy({
          by: ["visaTypeId"],
          where: appScope,
          _count: { _all: true },
        })
      : Promise.resolve([]),
    canSeeApps
      ? prisma.application.findMany({
          where: appScope,
          orderBy: { updatedAt: "desc" },
          take: 5,
          include: {
            customer: { select: { fullName: true, email: true } },
            visaType: { select: { title: true, subclass: true } },
          },
        })
      : Promise.resolve([]),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { visaType: { select: { title: true, subclass: true } } },
    }),
  ]);

  const visaTypes = await prisma.visaType.findMany({
    select: { id: true, title: true, subclass: true },
  });
  const visaNameById = new Map(
    visaTypes.map((v) => [v.id, `${v.title} (${v.subclass})`])
  );

  const maxStatusCount = Math.max(
    1,
    ...appsByStatus.map((s) => s._count._all)
  );
  const maxVisaCount = Math.max(
    1,
    ...appsByVisaRaw.map((v) => v._count._all)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            {session.role === "STAFF"
              ? "Leads and consultation appointments overview."
              : session.role === "CONSULTANT"
                ? "Your assigned visa applications, leads, and appointments."
                : "Live agency metrics across applications, documents, leads, and appointments."}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {canSeeApps ? (
          <>
            <Card className="p-4">
              <p className="text-xs font-medium text-ink-600">Total Applications</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                {totalApps}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-ink-600">New Applications</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-gold-600">
                {newApps}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-ink-600">Docs Pending Review</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                {pendingDocs}
              </p>
            </Card>
          </>
        ) : null}
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">New Leads</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-gold-600">
            {newLeads}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">Upcoming Appts</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {upcomingAppts}
          </p>
        </Card>
      </div>

      {/* Simple CSS Bar Charts (Applications by Status & Visa Type) */}
      {canSeeApps ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Applications by Status</CardTitle>
              <CardDescription>Live count grouped by workflow stage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {appsByStatus.length === 0 ? (
                <p className="text-xs text-ink-600">No applications yet.</p>
              ) : (
                appsByStatus.map((row) => {
                  const pct = Math.round((row._count._all / maxStatusCount) * 100);
                  return (
                    <div key={row.status} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-navy-900">
                        <span>{row.status}</span>
                        <span>{row._count._all}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-100">
                        <div
                          className="h-full rounded-full bg-navy-900"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Applications by Visa Type</CardTitle>
              <CardDescription>Distribution across Australian subclasses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {appsByVisaRaw.length === 0 ? (
                <p className="text-xs text-ink-600">No applications yet.</p>
              ) : (
                appsByVisaRaw.map((row) => {
                  const pct = Math.round((row._count._all / maxVisaCount) * 100);
                  return (
                    <div key={row.visaTypeId} className="space-y-1">
                      <div className="flex justify-between gap-2 text-xs font-medium text-navy-900">
                        <span className="truncate">
                          {visaNameById.get(row.visaTypeId) || row.visaTypeId}
                        </span>
                        <span className="shrink-0">{row._count._all}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-100">
                        <div
                          className="h-full rounded-full bg-gold-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Recent Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {canSeeApps ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Recent Applications</CardTitle>
              <Link
                href="/admin/applications"
                className={buttonClasses({ variant: "ghost", size: "sm" })}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentApps.length === 0 ? (
                <p className="text-xs text-ink-600">No applications found.</p>
              ) : (
                recentApps.map((a) => {
                  const st = formatApplicationStatus(a.status);
                  return (
                    <Link
                      key={a.id}
                      href={`/admin/applications/${a.id}`}
                      className="block rounded-md border border-border-subtle bg-ivory-50 p-3 hover:border-navy-900/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-navy-900">
                          {a.applicationCode || a.referenceCode}
                        </span>
                        <Badge variant={st.variant}>{st.labelEn}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-medium text-navy-900">
                        {a.customer.fullName}
                      </p>
                      <p className="text-xs text-ink-600">
                        {a.visaType.title} ({a.visaType.subclass})
                      </p>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Recent Leads</CardTitle>
            <Link
              href="/admin/leads"
              className={buttonClasses({ variant: "ghost", size: "sm" })}
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentLeads.length === 0 ? (
              <p className="text-xs text-ink-600">No leads yet.</p>
            ) : (
              recentLeads.map((l) => (
                <div
                  key={l.id}
                  className="rounded-md border border-border-subtle bg-ivory-50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy-900">
                      {l.fullName}
                    </span>
                    <Badge variant="gold">{l.status}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-600">
                    {l.source} • {l.phone}
                    {l.pointsScore !== null ? ` • ${l.pointsScore} pts` : ""}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
