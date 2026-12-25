"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export interface AdminLeadRow {
  id: string;
  source: string;
  fullName: string;
  phone: string;
  email: string;
  visaLabel: string | null;
  pointsScore: number | null;
  status: string;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string;
}

const LEAD_STATUSES = ["NEW", "CALLED", "INTERESTED", "APPLIED", "LOST"] as const;

export function AdminLeadsClient({ leads: initialLeads }: { leads: AdminLeadRow[] }) {
  const router = useRouter();
  const [leads, setLeads] = React.useState(initialLeads);
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [sourceFilter, setSourceFilter] = React.useState("");
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (sourceFilter && l.source !== sourceFilter) return false;
      if (!term) return true;
      return (
        l.fullName.toLowerCase().includes(term) ||
        l.phone.toLowerCase().includes(term) ||
        l.email.toLowerCase().includes(term)
      );
    });
  }, [leads, q, statusFilter, sourceFilter]);

  function updateLocal(id: string, patch: Partial<AdminLeadRow>) {
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function saveLead(lead: AdminLeadRow) {
    setSavingId(lead.id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: lead.status,
          notes: lead.notes ?? "",
          followUpDate: lead.followUpDate || null,
        }),
      });
      if (res.ok) {
        setMsg(`Saved lead ${lead.fullName}.`);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          Leads CRM
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          All inquiries from eligibility checks, consultation bookings, and the
          contact form.
        </p>
      </div>

      {msg ? (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900"
        >
          {msg}
        </div>
      ) : null}

      <Card>
        <CardContent className="pt-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, phone, email..."
                className="h-10 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            >
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
            >
              <option value="">All Sources</option>
              <option value="ELIGIBILITY_CHECK">ELIGIBILITY_CHECK</option>
              <option value="CONSULTATION_BOOKING">CONSULTATION_BOOKING</option>
              <option value="CONTACT_FORM">CONTACT_FORM</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-600">
          No leads found.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <Card key={lead.id} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-navy-900">
                    {lead.fullName}
                  </p>
                  <p className="text-xs text-ink-600 break-all">
                    {lead.phone} • {lead.email}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline">{lead.source}</Badge>
                  {lead.pointsScore !== null ? (
                    <Badge variant="gold">{lead.pointsScore} pts</Badge>
                  ) : null}
                  <Badge variant="navy">{lead.status}</Badge>
                </div>
              </div>

              <p className="text-xs text-ink-600">
                Visa: {lead.visaLabel || "Not specified"} • Created:{" "}
                {new Date(lead.createdAt).toLocaleDateString("en-AU")}
              </p>

              <div className="grid gap-3 pt-1 sm:grid-cols-12">
                <select
                  aria-label="Lead status"
                  value={lead.status}
                  onChange={(e) => updateLocal(lead.id, { status: e.target.value })}
                  className="h-9 rounded-md border border-border-subtle bg-white px-2.5 text-xs sm:col-span-3"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  aria-label="Follow-up date"
                  value={lead.followUpDate ?? ""}
                  onChange={(e) =>
                    updateLocal(lead.id, { followUpDate: e.target.value })
                  }
                  className="h-9 rounded-md border border-border-subtle bg-white px-2.5 text-xs sm:col-span-3"
                />
                <input
                  type="text"
                  aria-label="Lead notes"
                  value={lead.notes ?? ""}
                  onChange={(e) => updateLocal(lead.id, { notes: e.target.value })}
                  placeholder="Call notes..."
                  className="h-9 rounded-md border border-border-subtle bg-white px-2.5 text-xs sm:col-span-4"
                />
                <Button
                  variant="primary"
                  size="sm"
                  disabled={savingId === lead.id}
                  onClick={() => saveLead(lead)}
                  className="sm:col-span-2"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingId === lead.id ? "..." : "Save"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
