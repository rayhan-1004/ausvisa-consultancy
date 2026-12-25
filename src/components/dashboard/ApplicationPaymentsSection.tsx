"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Copy,
  CreditCard,
  Printer,
  Send,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import {
  computePaymentSummary,
  formatBdt,
} from "@/lib/payment-provider";
import {
  formatPaymentMethod,
  formatPaymentStatus,
} from "@/lib/status-labels";
import { trackPaymentSubmitted } from "@/lib/analytics";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export interface AppPaymentItem {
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
}

export function ApplicationPaymentsSection({
  applicationId,
  applicationStatus,
  totalPayable,
  paymentNote,
  initialPayments,
}: {
  applicationId: string;
  applicationStatus: string;
  totalPayable: number;
  paymentNote: string | null;
  initialPayments: AppPaymentItem[];
}) {
  const { lang } = useLanguage();
  const settings = useSiteSettings();
  const router = useRouter();

  const [payments, setPayments] = React.useState(initialPayments);
  const [method, setMethod] = React.useState<"BKASH" | "NAGAD" | "BANK">("BKASH");
  const [amount, setAmount] = React.useState("");
  const [transactionId, setTransactionId] = React.useState("");
  const [paidAt, setPaidAt] = React.useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const summary = React.useMemo(
    () => computePaymentSummary(totalPayable, payments),
    [totalPayable, payments]
  );

  function copyValue(key: string, val: string) {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const numAmt = Number(amount);
    if (!numAmt || numAmt <= 0) {
      setError("Please enter a payment amount greater than ৳0.");
      return;
    }
    if (numAmt > summary.submittableDue) {
      setError(
        `Amount exceeds remaining due (${formatBdt(summary.submittableDue)}).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          amount: numAmt,
          transactionId,
          paidAt,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit payment.");
        return;
      }

      setPayments((prev) => [
        {
          id: data.payment.id,
          invoiceNo: data.payment.invoiceNo,
          amount: data.payment.amount,
          method: data.payment.method,
          transactionId: data.payment.transactionId,
          status: data.payment.status,
          rejectionReason: null,
          note: note || null,
          paidAt: data.payment.paidAt,
          createdAt: data.payment.createdAt,
        },
        ...prev,
      ]);
      setAmount("");
      setTransactionId("");
      setNote("");
      trackPaymentSubmitted(method);
      setSuccess(
        lang === "bn"
          ? "পেমেন্ট তথ্য জমা হয়েছে — অ্যাডমিন যাচাইয়ের পর ইনভয়েস চালু হবে।"
          : "Payment submitted for verification. Once verified by our team, your invoice will be available to print."
      );
      router.refresh();
    } catch {
      setError("Network error while submitting payment.");
    } finally {
      setSubmitting(false);
    }
  }

  const isDraft = applicationStatus === "DRAFT";

  return (
    <Card id="payments">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <CreditCard className="h-5 w-5 text-gold-600" aria-hidden="true" />
            {lang === "bn"
              ? "কনসালট্যান্সি সার্ভিস চার্জ ও পেমেন্ট"
              : "Agency Service Charge & Payments"}
          </CardTitle>
          <Badge variant="outline">
            {lang === "bn" ? "অনলাইন কার্ড শীঘ্রই আসছে" : "Online card payment coming soon"}
          </Badge>
        </div>
        <CardDescription>
          {lang === "bn"
            ? "এখানে শুধুমাত্র আমাদের কনসালট্যান্সি সার্ভিস চার্জ পরিশোধ করবেন। সরকারি ভিসা ফি আলাদাভাবে নির্ধারিত ও পরিশোধযোগ্য।"
            : "Payments below cover our private agency service charge only. Official Australian Government visa fees are confirmed and paid separately as advised."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Money Summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border-subtle bg-ivory-50 p-3.5">
            <p className="text-xs font-medium text-ink-600">
              {lang === "bn" ? "মোট সার্ভিস চার্জ" : "Total Payable"}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
              {formatBdt(summary.totalPayable)}
            </p>
          </div>
          <div className="rounded-lg border border-border-subtle bg-ivory-50 p-3.5">
            <p className="text-xs font-medium text-ink-600">
              {lang === "bn" ? "যাচাইকৃত পরিশোধ" : "Verified Paid"}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-emerald-700">
              {formatBdt(summary.verifiedPaid)}
            </p>
          </div>
          <div className="rounded-lg border border-navy-900 bg-navy-950 p-3.5 text-white">
            <p className="text-xs font-medium text-gold-400">
              {lang === "bn" ? "বাকি পরিমাণ (Due)" : "Remaining Due"}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold">
              {formatBdt(summary.dueAmount)}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-medium text-ink-600">
            <span>
              {lang === "bn" ? "পরিশোধের অগ্রগতি" : "Payment Progress"} (
              {summary.progressPercent}%)
            </span>
            {summary.pendingVerification > 0 ? (
              <span className="text-gold-600">
                Pending verification: {formatBdt(summary.pendingVerification)}
              </span>
            ) : null}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-100">
            <div
              className="h-full rounded-full bg-navy-900 transition-all"
              style={{ width: `${summary.progressPercent}%` }}
            />
          </div>
          {paymentNote ? (
            <p className="pt-1 text-xs text-ink-600">Note: {paymentNote}</p>
          ) : null}
        </div>

        {/* Manual Payment Instructions + Submit Form */}
        {!isDraft && summary.submittableDue > 0 ? (
          <div className="rounded-lg border border-border-subtle bg-ivory-50 p-4 sm:p-5 space-y-4">
            <h3 className="font-serif text-base font-semibold text-navy-900">
              {lang === "bn"
                ? "ম্যানুয়াল পেমেন্ট জমা দিন (বিকাশ / নগদ / ব্যাংক)"
                : "Submit Manual Payment (bKash / Nagad / Bank)"}
            </h3>

            {/* Agency Payment Account Details from Site Settings */}
            <div className="rounded-md border border-border-subtle bg-white p-3.5 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-navy-900">bKash:</strong>{" "}
                  <span data-testid="agency-bkash">{settings.bkashNumber}</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyValue("bkash", settings.bkashNumber)}
                  className="inline-flex items-center gap-1 text-gold-600 hover:text-navy-900 font-semibold cursor-pointer"
                >
                  {copiedKey === "bkash" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "bkash" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle/60 pt-2">
                <span>
                  <strong className="text-navy-900">Nagad:</strong>{" "}
                  <span>{settings.nagadNumber}</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyValue("nagad", settings.nagadNumber)}
                  className="inline-flex items-center gap-1 text-gold-600 hover:text-navy-900 font-semibold cursor-pointer"
                >
                  {copiedKey === "nagad" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "nagad" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-2 border-t border-border-subtle/60 pt-2">
                <span className="break-words">
                  <strong className="text-navy-900">Bank:</strong>{" "}
                  {settings.bankDetails}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue("bank", settings.bankDetails)}
                  className="inline-flex items-center gap-1 text-gold-600 hover:text-navy-900 font-semibold shrink-0 cursor-pointer"
                >
                  {copiedKey === "bank" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "bank" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            {success ? (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                {success}
              </div>
            ) : null}
            {error ? (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="pay-method"
                  className="block text-sm font-medium text-navy-900"
                >
                  {lang === "bn" ? "পেমেন্ট মাধ্যম *" : "Payment Method *"}
                </label>
                <select
                  id="pay-method"
                  value={method}
                  onChange={(e) =>
                    setMethod(e.target.value as "BKASH" | "NAGAD" | "BANK")
                  }
                  className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm"
                >
                  <option value="BKASH">bKash</option>
                  <option value="NAGAD">Nagad</option>
                  <option value="BANK">Bank Transfer</option>
                </select>
              </div>

              <Input
                label={
                  lang === "bn"
                    ? `পরিমাণ (BDT ৳, সর্বোচ্চ ${formatBdt(summary.submittableDue)}) *`
                    : `Amount (BDT ৳, max ${formatBdt(summary.submittableDue)}) *`
                }
                type="number"
                min={1}
                max={summary.submittableDue}
                required
                placeholder="e.g. 20000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <Input
                label={
                  lang === "bn"
                    ? "ট্রানজেকশন আইডি (TrxID) *"
                    : "Transaction ID / Reference *"
                }
                required
                placeholder="e.g. BKH9X281K0"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
              />

              <Input
                label={lang === "bn" ? "পেমেন্টের তারিখ *" : "Payment Date *"}
                type="date"
                required
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
              />

              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="gold"
                  size="md"
                  disabled={submitting}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {submitting
                    ? lang === "bn"
                      ? "জমা হচ্ছে..."
                      : "Submitting..."
                    : lang === "bn"
                      ? "পেমেন্ট জমা দিন"
                      : "Submit Payment for Verification"}
                </Button>
              </div>
            </form>
          </div>
        ) : null}

        {/* Payment History */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-navy-900">
            {lang === "bn" ? "পেমেন্ট ইতিহাস" : "Payment History"}
          </h3>
          {payments.length === 0 ? (
            <p className="text-xs text-ink-600">
              {lang === "bn"
                ? "এখনো কোনো পেমেন্ট জমা দেওয়া হয়নি।"
                : "No payments recorded for this application yet."}
            </p>
          ) : (
            <div className="space-y-2.5">
              {payments.map((pay) => {
                const isVerified =
                  pay.status === "VERIFIED" || pay.status === "PAID";
                return (
                  <div
                    key={pay.id}
                    className="rounded-lg border border-border-subtle bg-white p-3.5 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-navy-900">
                        {pay.invoiceNo || pay.id.slice(0, 10)} •{" "}
                        {formatBdt(pay.amount)}
                      </span>
                      <Badge
                        variant={
                          isVerified
                            ? "navy"
                            : pay.status === "REJECTED" ||
                                pay.status === "REFUNDED"
                              ? "demo"
                              : "gold"
                        }
                      >
                        {formatPaymentStatus(pay.status, lang)}
                      </Badge>
                    </div>
                    <p className="text-ink-600 break-all">
                      {formatPaymentMethod(pay.method, lang)} • TrxID: {pay.transactionId || "—"} •{" "}
                      {pay.paidAt
                        ? new Date(pay.paidAt).toLocaleDateString("en-AU")
                        : new Date(pay.createdAt).toLocaleDateString("en-AU")}
                    </p>
                    {pay.status === "REJECTED" && pay.rejectionReason ? (
                      <div className="flex items-start gap-1.5 rounded bg-red-50 px-2.5 py-1.5 text-red-800">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          {lang === "bn" ? "কারণ:" : "Reason:"} {pay.rejectionReason}
                        </span>
                      </div>
                    ) : null}
                    {isVerified ? (
                      <div>
                        <Link
                          href={`/dashboard/invoices/${pay.id}`}
                          className={buttonClasses({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          {lang === "bn"
                            ? "ইনভয়েস / প্রিন্ট"
                            : "View / Print Invoice"}
                        </Link>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
