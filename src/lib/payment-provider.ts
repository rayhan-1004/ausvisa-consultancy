import crypto from "crypto";

export interface PaymentCheckoutRequest {
  applicationId: string;
  amountBdt: number;
  customerName: string;
  customerEmail: string;
  invoiceNo: string;
}

export interface PaymentCheckoutResult {
  mode: "manual" | "redirect";
  redirectUrl?: string;
  message: string;
}

/**
 * Gateway-ready PaymentProvider interface.
 * Implement SSLCommerzProvider or StripeProvider here when a live gateway is contracted.
 */
export interface PaymentProvider {
  readonly name: string;
  readonly isLiveGatewayConfigured: boolean;
  initiateCheckout(
    req: PaymentCheckoutRequest
  ): Promise<PaymentCheckoutResult>;
}

class ManualPaymentProvider implements PaymentProvider {
  readonly name = "manual";
  readonly isLiveGatewayConfigured = false;

  async initiateCheckout(): Promise<PaymentCheckoutResult> {
    return {
      mode: "manual",
      message:
        "Manual bKash / Nagad / Bank verification is active. Online card payment coming soon.",
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  const configured = (process.env.PAYMENT_PROVIDER || "manual").toLowerCase();
  if (
    configured === "sslcommerz" &&
    process.env.SSLCOMMERZ_STORE_ID &&
    process.env.SSLCOMMERZ_STORE_PASSWORD
  ) {
    // Future: return new SslCommerzPaymentProvider();
  }
  if (configured === "stripe" && process.env.STRIPE_SECRET_KEY) {
    // Future: return new StripePaymentProvider();
  }
  return new ManualPaymentProvider();
}

export function formatBdt(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "৳0";
  return `৳${Math.round(num).toLocaleString("en-US")}`;
}

export function generateInvoiceNo(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomInt(1000, 9999);
  return `INV-${y}${m}${d}-${rand}`;
}

/**
 * Default BDT payable fallback if totalPayable has not been overridden by SUPER_ADMIN.
 * Converts demo AUD figure at ~80 BDT/AUD rounded to nearest 1,000 BDT, or defaults to 50,000 BDT.
 */
export function resolveTotalPayableBdt(
  applicationTotalPayable: { toString(): string } | number | null | undefined,
  visaServiceChargeAmount?: { toString(): string } | number | null
): number {
  if (applicationTotalPayable !== null && applicationTotalPayable !== undefined) {
    const val = Number(applicationTotalPayable.toString());
    if (!Number.isNaN(val) && val >= 0) return val;
  }
  if (visaServiceChargeAmount !== null && visaServiceChargeAmount !== undefined) {
    const aud = Number(visaServiceChargeAmount.toString());
    if (!Number.isNaN(aud) && aud > 0) {
      return Math.round((aud * 80) / 1000) * 1000;
    }
  }
  return 50000;
}

export interface PaymentSummary {
  totalPayable: number;
  verifiedPaid: number;
  pendingVerification: number;
  dueAmount: number;
  submittableDue: number; // totalPayable - verifiedPaid - pendingVerification (prevents double-submit overpayment)
  progressPercent: number;
}

export function computePaymentSummary(
  totalPayable: number,
  payments: { amount: { toString(): string } | number; status: string }[]
): PaymentSummary {
  let verifiedPaid = 0;
  let pendingVerification = 0;

  for (const pay of payments) {
    const amt = Number(pay.amount.toString());
    if (Number.isNaN(amt) || amt <= 0) continue;
    if (pay.status === "VERIFIED" || pay.status === "PAID") {
      verifiedPaid += amt;
    } else if (pay.status === "PENDING_VERIFICATION" || pay.status === "PENDING") {
      pendingVerification += amt;
    }
  }

  const dueAmount = Math.max(0, totalPayable - verifiedPaid);
  const submittableDue = Math.max(0, totalPayable - verifiedPaid - pendingVerification);
  const progressPercent =
    totalPayable > 0
      ? Math.min(100, Math.round((verifiedPaid / totalPayable) * 100))
      : 0;

  return {
    totalPayable,
    verifiedPaid,
    pendingVerification,
    dueAmount,
    submittableDue,
    progressPercent,
  };
}
