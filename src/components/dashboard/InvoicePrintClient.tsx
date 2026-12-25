"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { formatBdt } from "@/lib/payment-provider";
import { Button } from "@/components/ui/Button";

interface InvoiceData {
  invoiceNo: string;
  agencyName: string;
  agencyPhone: string;
  agencyEmail: string;
  agencyAddress: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  applicationCode: string;
  visaTitle: string;
  amount: number;
  method: string;
  transactionId: string;
  paidDate: string;
  verifiedDate: string;
  backUrl: string;
}

export function InvoicePrintClient({ invoice }: { invoice: InvoiceData }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 pb-24 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-6 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={invoice.backUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-gold-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
        <Button variant="primary" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print / Save PDF
        </Button>
      </div>

      <div className="rounded-lg border border-border-subtle bg-white p-4 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b-2 border-navy-900 pb-6 sm:flex-row">
          <div>
            <p className="font-serif text-2xl font-bold text-navy-900">
              {invoice.agencyName}
            </p>
            <p className="mt-1 text-xs text-ink-600">{invoice.agencyAddress}</p>
            <p className="text-xs text-ink-600">
              {invoice.agencyPhone} • {invoice.agencyEmail}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Official Payment Receipt
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-navy-900">
              {invoice.invoiceNo}
            </p>
            <p className="mt-0.5 text-xs text-emerald-700 font-semibold">
              STATUS: VERIFIED
            </p>
          </div>
        </div>

        {/* Bill To & Meta */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
              Received From
            </p>
            <p className="mt-1 font-semibold text-navy-900">
              {invoice.customerName}
            </p>
            <p className="text-xs text-ink-600">{invoice.customerEmail}</p>
            {invoice.customerPhone ? (
              <p className="text-xs text-ink-600">{invoice.customerPhone}</p>
            ) : null}
          </div>
          <div className="sm:text-right text-xs space-y-1 text-ink-700">
            <p>
              <strong>Application Code:</strong> {invoice.applicationCode}
            </p>
            <p>
              <strong>Visa Pathway:</strong> {invoice.visaTitle}
            </p>
            <p>
              <strong>Payment Date:</strong> {invoice.paidDate}
            </p>
            <p>
              <strong>Verified On:</strong> {invoice.verifiedDate}
            </p>
          </div>
        </div>

        {/* Line Item — Mobile Stacked Card (hidden on sm+ and print) */}
        <div className="mt-6 space-y-3 rounded-md border border-border-subtle p-3.5 text-sm sm:hidden print:hidden">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-600">
              Description
            </p>
            <p className="mt-0.5 font-medium text-navy-900">
              Consultancy Service Charge — {invoice.visaTitle}
            </p>
            <p className="text-xs text-ink-600">
              Application {invoice.applicationCode} (Private agency advisory fee only)
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
            <span className="text-ink-600">Method / TrxID</span>
            <span className="text-right font-medium text-navy-900">
              {invoice.method} · <span className="font-mono">{invoice.transactionId}</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
            <span className="text-xs font-bold text-navy-900">
              Total Verified Service Charge (BDT)
            </span>
            <span className="text-base font-bold text-navy-900">
              {formatBdt(invoice.amount)}
            </span>
          </div>
        </div>

        {/* Line Item Table — Desktop & Print */}
        <div className="mt-8 hidden overflow-x-auto rounded-md border border-border-subtle sm:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-100 text-xs uppercase tracking-wider text-navy-900">
              <tr>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Method / TrxID</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              <tr>
                <td className="px-4 py-4">
                  <p className="font-medium text-navy-900">
                    Consultancy Service Charge — {invoice.visaTitle}
                  </p>
                  <p className="text-xs text-ink-600">
                    Application {invoice.applicationCode} (Private agency advisory fee only)
                  </p>
                </td>
                <td className="px-4 py-4 text-xs text-ink-700">
                  <p className="font-semibold">{invoice.method}</p>
                  <p className="font-mono">{invoice.transactionId}</p>
                </td>
                <td className="px-4 py-4 text-right font-semibold text-navy-900">
                  {formatBdt(invoice.amount)}
                </td>
              </tr>
              <tr className="bg-ivory-50 font-bold">
                <td className="px-4 py-3 text-navy-900" colSpan={2}>
                  Total Verified Service Charge Received (BDT)
                </td>
                <td className="px-4 py-3 text-right text-base text-navy-900">
                  {formatBdt(invoice.amount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer Legal Note */}
        <div className="mt-8 border-t border-border-subtle pt-4 text-[11px] leading-relaxed text-ink-600">
          <p>
            This receipt confirms payment of private agency consultancy service
            charges only. Official Australian Government visa application charges
            are separate and paid directly as advised. Visa decisions are made
            solely by the Australian Department of Home Affairs.
          </p>
        </div>
      </div>
    </div>
  );
}
