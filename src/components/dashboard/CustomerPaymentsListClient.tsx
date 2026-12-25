"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatBdt } from "@/lib/payment-provider";
import {
  formatPaymentMethod,
  formatPaymentStatus,
} from "@/lib/status-labels";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface CustomerPaymentRow {
  id: string;
  invoiceNo: string | null;
  amount: number;
  method: string;
  transactionId: string | null;
  status: string;
  rejectionReason: string | null;
  paidAt: string | null;
  applicationId: string | null;
  applicationCode: string | null;
  visaTitle: string | null;
}

export function CustomerPaymentsListClient({
  totalPayable,
  totalVerified,
  totalDue,
  payments,
}: {
  totalPayable: number;
  totalVerified: number;
  totalDue: number;
  payments: CustomerPaymentRow[];
}) {
  const { lang } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          {lang === "bn" ? "আমার পেমেন্ট ও ইনভয়েস" : "My Payments & Invoices"}
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          {lang === "bn"
            ? "আপনার সকল আবেদনের সার্ভিস চার্জ পেমেন্ট ও যাচাইকৃত ইনভয়েস।"
            : "Overview of agency service charge payments across your applications."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-ink-600">
            {lang === "bn" ? "মোট প্রদেয়" : "Total Payable"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {formatBdt(totalPayable)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-600">
            {lang === "bn" ? "যাচাইকৃত পরিশোধ" : "Total Verified Paid"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-emerald-700">
            {formatBdt(totalVerified)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-600">
            {lang === "bn" ? "মোট বাকি" : "Total Due"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-gold-600">
            {formatBdt(totalDue)}
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {lang === "bn" ? "পেমেন্ট তালিকা" : "Payment History"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-ink-600">
              {lang === "bn"
                ? "এখনো কোনো পেমেন্ট নেই।"
                : "No payments submitted yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => {
                const isVerified = p.status === "VERIFIED" || p.status === "PAID";
                return (
                  <div
                    key={p.id}
                    className="rounded-lg border border-border-subtle bg-ivory-50 p-4 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-navy-900">
                        {p.invoiceNo || p.id.slice(0, 10)} • {formatBdt(p.amount)}
                      </span>
                      <Badge
                        variant={
                          isVerified
                            ? "navy"
                            : p.status === "REJECTED" || p.status === "REFUNDED"
                              ? "demo"
                              : "gold"
                        }
                      >
                        {formatPaymentStatus(p.status, lang)}
                      </Badge>
                    </div>
                    <p className="text-ink-700">
                      {p.applicationCode || "—"} {p.visaTitle ? `• ${p.visaTitle}` : ""}
                    </p>
                    <p className="text-ink-600 break-all">
                      {formatPaymentMethod(p.method, lang)} • TrxID: {p.transactionId || "—"}
                    </p>
                    {p.rejectionReason ? (
                      <p className="text-red-700">
                        {lang === "bn" ? "কারণ:" : "Reason:"} {p.rejectionReason}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {p.applicationId ? (
                        <Link
                          href={`/dashboard/applications/${p.applicationId}`}
                          className={buttonClasses({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          {lang === "bn" ? "আবেদন দেখুন" : "Open Application"}
                        </Link>
                      ) : null}
                      {isVerified ? (
                        <Link
                          href={`/dashboard/invoices/${p.id}`}
                          className={buttonClasses({
                            variant: "primary",
                            size: "sm",
                          })}
                        >
                          <Printer className="h-3.5 w-3.5" />{" "}
                          {lang === "bn" ? "ইনভয়েস" : "Invoice"}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
