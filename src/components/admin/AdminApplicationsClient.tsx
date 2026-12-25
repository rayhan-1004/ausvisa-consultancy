"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Search } from "lucide-react";
import { formatApplicationStatus } from "@/lib/application-schema";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export interface AdminAppRow {
  id: string;
  code: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  visaTypeId: string;
  visaLabel: string;
  assignedConsultantId: string | null;
  assignedConsultantName: string | null;
  docCount: number;
}

export function AdminApplicationsClient({
  applications,
  visas,
  consultants,
  isSuperAdmin,
}: {
  applications: AdminAppRow[];
  visas: { id: string; label: string }[];
  consultants: { id: string; name: string }[];
  isSuperAdmin: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [visaFilter, setVisaFilter] = React.useState("");
  const [consultantFilter, setConsultantFilter] = React.useState("");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter && a.status !== statusFilter) return false;
      if (visaFilter && a.visaTypeId !== visaFilter) return false;
      if (consultantFilter) {
        if (consultantFilter === "UNASSIGNED" && a.assignedConsultantId)
          return false;
        if (
          consultantFilter !== "UNASSIGNED" &&
          a.assignedConsultantId !== consultantFilter
        )
          return false;
      }
      if (dateFrom && a.createdAt.slice(0, 10) < dateFrom) return false;
      if (dateTo && a.createdAt.slice(0, 10) > dateTo) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.customerName.toLowerCase().includes(q) ||
        a.customerEmail.toLowerCase().includes(q) ||
        a.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [
    applications,
    query,
    statusFilter,
    visaFilter,
    consultantFilter,
    dateFrom,
    dateTo,
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          Applications Management
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          {isSuperAdmin
            ? "Search, filter, assign consultants, review documents, and update application statuses."
            : "Showing applications assigned to you."}
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-5 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Code, name, email, mobile..."
                className="h-10 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            >
              <option value="">All Statuses</option>
              {[
                "DRAFT",
                "NEW",
                "DOCUMENT_PENDING",
                "UNDER_REVIEW",
                "SUBMITTED",
                "BIOMETRICS_MEDICAL",
                "APPROVED",
                "REJECTED",
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={visaFilter}
              onChange={(e) => setVisaFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            >
              <option value="">All Visa Types</option>
              {visas.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>

            {isSuperAdmin ? (
              <select
                value={consultantFilter}
                onChange={(e) => setConsultantFilter(e.target.value)}
                className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
              >
                <option value="">All Consultants</option>
                <option value="UNASSIGNED">Unassigned</option>
                {consultants.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : null}

            <input
              type="date"
              aria-label="From date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            />
            <input
              type="date"
              aria-label="To date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            />
          </div>
          <p className="text-xs text-ink-600">
            Showing {filtered.length} of {applications.length} applications
          </p>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-600">
          No applications match the current filters.
        </Card>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((a) => {
              const st = formatApplicationStatus(a.status);
              return (
                <Card key={a.id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-navy-900">
                      {a.code}
                    </span>
                    <Badge variant={st.variant}>{st.labelEn}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-navy-900">
                    {a.customerName}
                  </p>
                  <p className="text-xs text-ink-600 break-all">
                    {a.customerEmail} • {a.customerPhone || "—"}
                  </p>
                  <p className="text-xs text-ink-700">{a.visaLabel}</p>
                  <p className="text-xs text-ink-600">
                    Consultant: {a.assignedConsultantName || "Unassigned"} • Docs:{" "}
                    {a.docCount}
                  </p>
                  <Link
                    href={`/admin/applications/${a.id}`}
                    className={buttonClasses({
                      variant: "primary",
                      size: "sm",
                      className: "w-full",
                    })}
                  >
                    <Eye className="h-3.5 w-3.5" /> Open Application
                  </Link>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-lg border border-border-subtle bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory-100 text-xs uppercase tracking-wider text-navy-900">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Applicant</th>
                  <th className="px-4 py-3 font-semibold">Visa</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Consultant</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((a) => {
                  const st = formatApplicationStatus(a.status);
                  return (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-900">
                        {a.code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-navy-900">{a.customerName}</p>
                        <p className="text-xs text-ink-600">{a.customerEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-700">
                        {a.visaLabel}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={st.variant}>{st.labelEn}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-700">
                        {a.assignedConsultantName || "Unassigned"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/applications/${a.id}`}
                          className={buttonClasses({ variant: "secondary", size: "sm" })}
                        >
                          <Eye className="h-3.5 w-3.5" /> Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
