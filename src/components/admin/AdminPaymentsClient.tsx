"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Plus, Printer, RotateCcw, Search, X } from "lucide-react";
import { formatBdt } from "@/lib/payment-provider";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export interface AdminPaymentRow {
  id: string;
  invoiceNo: string | null;
  amount: number;
  method: string;
  transactionId: string | null;
  status: string;
  rejectionReason: string | null;
  note: string | null;
  paidAt: string | null;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  applicationId: string | null;
  applicationCode: string | null;
  visaLabel: string | null;
}

export interface AdminDueRow {
  applicationId: string;
  code: string;
  customerName: string;
  visaLabel: string;
  payable: number;
  paid: number;
  due: number;
}

export function AdminPaymentsClient({
  isSuperAdmin,
  totalVerified,
  pendingAmount,
  pendingCount,
  totalDue,
  payments,
  dueList,
}: {
  isSuperAdmin: boolean;
  totalVerified: number;
  pendingAmount: number;
  pendingCount: number;
  totalDue: number;
  payments: AdminPaymentRow[];
  dueList: AdminDueRow[];
}) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [methodFilter, setMethodFilter] = React.useState("");
  const [rejectId, setRejectId] = React.useState<string | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  // Record direct manual/cash payment form (SUPER_ADMIN only)
  const [cashAppId, setCashAppId] = React.useState(dueList[0]?.applicationId ?? "");
  const [cashAmount, setCashAmount] = React.useState("");
  const [cashMethod, setCashMethod] = React.useState<"CASH" | "BKASH" | "NAGAD" | "BANK">("CASH");
  const [cashNote, setCashNote] = React.useState("");

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (methodFilter && p.method !== methodFilter) return false;
      if (!term) return true;
      return (
        (p.invoiceNo?.toLowerCase().includes(term) ?? false) ||
        (p.transactionId?.toLowerCase().includes(term) ?? false) ||
        (p.applicationCode?.toLowerCase().includes(term) ?? false) ||
        p.customerName.toLowerCase().includes(term) ||
        p.customerEmail.toLowerCase().includes(term)
      );
    });
  }, [payments, q, statusFilter, methodFilter]);

  async function patchPayment(
    id: string,
    payload: Record<string, unknown>,
    okText: string
  ) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Action failed.");
        return;
      }
      setMsg(okText);
      setRejectId(null);
      setRejectReason("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleRecordCash(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: cashAppId,
          amount: Number(cashAmount),
          method: cashMethod,
          note: cashNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Unable to record payment.");
        return;
      }
      setMsg(`Recorded verified payment (${data.payment.invoiceNo}).`);
      setCashAmount("");
      setCashNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          Payments &amp; Invoices
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          {isSuperAdmin
            ? "Verify manual bKash/Nagad/Bank submissions, record cash payments, process refunds, and track dues."
            : "Read-only view of payments for your assigned applications."}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">Total Received (Verified)</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-emerald-700">
            {formatBdt(totalVerified)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">
            Pending Verification ({pendingCount})
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-gold-600">
            {formatBdt(pendingAmount)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">Total Due Across Apps</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {formatBdt(totalDue)}
          </p>
        </Card>
      </div>

      {msg ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {msg}
        </div>
      ) : null}
      {err ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
        >
          {err}
        </div>
      ) : null}

      {/* Record Direct Cash/Manual Payment (SUPER_ADMIN only) */}
      {isSuperAdmin && dueList.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Record Direct Cash / Office Payment (Verified)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecordCash} className="grid gap-3 sm:grid-cols-4">
              <select
                value={cashAppId}
                onChange={(e) => setCashAppId(e.target.value)}
                required
                className="h-10 rounded-md border border-border-subtle bg-white px-2.5 text-xs sm:col-span-2"
              >
                {dueList.map((d) => (
                  <option key={d.applicationId} value={d.applicationId}>
                    {d.code} — {d.customerName} (Due: {formatBdt(d.due)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                required
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                placeholder="Amount (BDT ৳)"
                className="h-10 rounded-md border border-border-subtle bg-white px-3 text-xs"
              />
              <select
                value={cashMethod}
                onChange={(e) =>
                  setCashMethod(
                    e.target.value as "CASH" | "BKASH" | "NAGAD" | "BANK"
                  )
                }
                className="h-10 rounded-md border border-border-subtle bg-white px-2.5 text-xs"
              >
                <option value="CASH">CASH</option>
                <option value="BKASH">BKASH</option>
                <option value="NAGAD">NAGAD</option>
                <option value="BANK">BANK</option>
              </select>
              <input
                type="text"
                value={cashNote}
                onChange={(e) => setCashNote(e.target.value)}
                placeholder="Admin note (e.g. Paid at Dhaka office)..."
                className="h-10 rounded-md border border-border-subtle bg-white px-3 text-xs sm:col-span-3"
              />
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                <Plus className="h-3.5 w-3.5" /> Record Payment
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Filters */}
      <Card>
        <CardContent className="pt-5 grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Invoice, TrxID, code, customer..."
              className="h-10 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="REFUNDED">REFUNDED</option>
          </select>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
          >
            <option value="">All Methods</option>
            <option value="BKASH">BKASH</option>
            <option value="NAGAD">NAGAD</option>
            <option value="BANK">BANK</option>
            <option value="CASH">CASH</option>
          </select>
        </CardContent>
      </Card>

      {/* Payments List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="p-8 text-center text-sm text-ink-600">
            No payments match your filters.
          </Card>
        ) : (
          filtered.map((p) => {
            const isPending =
              p.status === "PENDING_VERIFICATION" || p.status === "PENDING";
            const isVerified = p.status === "VERIFIED" || p.status === "PAID";
            return (
              <Card key={p.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-navy-900">
                    {p.invoiceNo || p.id.slice(0, 10)} • {formatBdt(p.amount)}
                  </span>
                  <Badge
                    variant={
                      isVerified
                        ? "navy"
                        : isPending
                          ? "gold"
                          : "demo"
                    }
                  >
                    {p.status}
                  </Badge>
                </div>
                <p className="text-sm font-medium text-navy-900">
                  {p.customerName}{" "}
                  <span className="text-xs font-normal text-ink-600">
                    ({p.applicationCode || "—"})
                  </span>
                </p>
                <p className="text-ink-600 break-all">
                  {p.method} • TrxID: {p.transactionId || "—"} •{" "}
                  {p.paidAt
                    ? new Date(p.paidAt).toLocaleDateString("en-AU")
                    : new Date(p.createdAt).toLocaleDateString("en-AU")}
                </p>
                {p.rejectionReason ? (
                  <p className="text-red-700">Reason: {p.rejectionReason}</p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {isVerified ? (
                    <Link
                      href={`/dashboard/invoices/${p.id}`}
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      <Printer className="h-3.5 w-3.5" /> Invoice
                    </Link>
                  ) : null}

                  {isSuperAdmin && isPending ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          patchPayment(p.id, { action: "VERIFY" }, "Payment verified.")
                        }
                      >
                        <Check className="h-3.5 w-3.5" /> Verify
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          setRejectId(rejectId === p.id ? null : p.id)
                        }
                        className="text-red-700 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </>
                  ) : null}

                  {isSuperAdmin && isVerified ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        patchPayment(
                          p.id,
                          { action: "REFUND", note: "Refunded by Super Admin" },
                          "Payment marked refunded."
                        )
                      }
                      className="text-red-700 hover:bg-red-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Refund
                    </Button>
                  ) : null}
                </div>

                {isSuperAdmin && rejectId === p.id ? (
                  <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Rejection reason (required)..."
                      className="h-9 flex-1 rounded-md border border-red-300 bg-white px-3 text-xs"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy || rejectReason.trim().length < 3}
                      onClick={() =>
                        patchPayment(
                          p.id,
                          {
                            action: "REJECT",
                            rejectionReason: rejectReason.trim(),
                          },
                          "Payment rejected."
                        )
                      }
                      className="border-red-300 text-red-700"
                    >
                      Confirm Reject
                    </Button>
                  </div>
                ) : null}
              </Card>
            );
          })
        )}
      </div>

      {/* Due List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Applications With Remaining Due ({dueList.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {dueList.length === 0 ? (
            <p className="text-xs text-ink-600">No applications with outstanding due.</p>
          ) : (
            dueList.map((d) => (
              <div
                key={d.applicationId}
                className="flex flex-col justify-between gap-2 rounded-md border border-border-subtle bg-ivory-50 p-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-navy-900">
                    {d.code} — {d.customerName}
                  </p>
                  <p className="text-ink-600">{d.visaLabel}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span>Payable: {formatBdt(d.payable)}</span>
                  <span className="text-emerald-700">Paid: {formatBdt(d.paid)}</span>
                  <span className="font-bold text-navy-900">
                    Due: {formatBdt(d.due)}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
