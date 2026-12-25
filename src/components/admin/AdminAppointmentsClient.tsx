"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, RefreshCw, X } from "lucide-react";
import {
  CONSULTATION_TIME_SLOTS,
  formatSlotLabel,
  type AvailableDateOption,
} from "@/lib/consultation-slots";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface AdminApptRow {
  id: string;
  bookingCode: string | null;
  guestName: string | null;
  guestEmail: string | null;
  guestPhone: string | null;
  bookingDate: string | null;
  timeSlot: string | null;
  type: string;
  status: string;
  scheduledAt: string;
  visaLabel: string | null;
}

export function AdminAppointmentsClient({
  appointments: initial,
  availableDates,
}: {
  appointments: AdminApptRow[];
  availableDates: AvailableDateOption[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState("");
  const [rescheduleId, setRescheduleId] = React.useState<string | null>(null);
  const [newDate, setNewDate] = React.useState(availableDates[0]?.dateStr ?? "");
  const [newSlot, setNewSlot] = React.useState<string>(
    CONSULTATION_TIME_SLOTS[0]
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return initial.filter((a) => !statusFilter || a.status === statusFilter);
  }, [initial, statusFilter]);

  async function runAction(
    id: string,
    payload: Record<string, unknown>,
    okMsg: string
  ) {
    setBusyId(id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action failed.");
        return;
      }
      setFeedback(okMsg);
      setRescheduleId(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
            Appointments
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            Confirm, cancel, or reschedule consultation bookings (with double-booking protection).
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {["SCHEDULED", "PENDING", "CONFIRMED", "RESCHEDULED", "CANCELLED"].map(
            (s) => (
              <option key={s} value={s}>
                {s}
              </option>
            )
          )}
        </select>
      </div>

      {feedback ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {feedback}
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-600">
          No appointments found.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((a) => (
            <Card key={a.id} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-gold-600">
                    {a.bookingCode || a.id.slice(0, 10)}
                  </span>
                  <p className="text-base font-semibold text-navy-900">
                    {a.guestName || "Client"}
                  </p>
                  <p className="text-xs text-ink-600 break-all">
                    {a.guestPhone || "—"} • {a.guestEmail || "—"}
                  </p>
                </div>
                <Badge
                  variant={
                    a.status === "CONFIRMED"
                      ? "navy"
                      : a.status === "CANCELLED"
                        ? "demo"
                        : "gold"
                  }
                >
                  {a.status}
                </Badge>
              </div>

              <p className="flex items-center gap-2 text-xs font-medium text-navy-900">
                <Calendar className="h-3.5 w-3.5 text-gold-600" />
                {a.bookingDate || a.scheduledAt.slice(0, 10)} •{" "}
                {a.timeSlot ? formatSlotLabel(a.timeSlot) : ""} (BST) •{" "}
                {a.type === "OFFICE_VISIT" ? "Office Visit" : "Online Call"}
                {a.visaLabel ? ` • ${a.visaLabel}` : ""}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={busyId === a.id || a.status === "CONFIRMED"}
                  onClick={() =>
                    runAction(a.id, { action: "CONFIRM" }, "Appointment confirmed.")
                  }
                >
                  <Check className="h-3.5 w-3.5" /> Confirm
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busyId === a.id}
                  onClick={() => {
                    setRescheduleId(rescheduleId === a.id ? null : a.id);
                    setNewDate(a.bookingDate || availableDates[0]?.dateStr || "");
                    setNewSlot(a.timeSlot || CONSULTATION_TIME_SLOTS[0]);
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Reschedule
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === a.id || a.status === "CANCELLED"}
                  onClick={() =>
                    runAction(a.id, { action: "CANCEL" }, "Appointment cancelled.")
                  }
                  className="text-red-700 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5" /> Cancel
                </Button>
              </div>

              {rescheduleId === a.id ? (
                <div className="mt-2 grid gap-2 rounded-md border border-border-subtle bg-ivory-50 p-3 sm:grid-cols-3">
                  <select
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="h-9 rounded-md border border-border-subtle bg-white px-2 text-xs"
                  >
                    {availableDates.map((d) => (
                      <option key={d.dateStr} value={d.dateStr}>
                        {d.displayEn}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    className="h-9 rounded-md border border-border-subtle bg-white px-2 text-xs"
                  >
                    {CONSULTATION_TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {formatSlotLabel(s)}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="gold"
                    size="sm"
                    disabled={busyId === a.id}
                    onClick={() =>
                      runAction(
                        a.id,
                        {
                          action: "RESCHEDULE",
                          bookingDate: newDate,
                          timeSlot: newSlot,
                        },
                        "Appointment rescheduled."
                      )
                    }
                  >
                    Save New Slot
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
