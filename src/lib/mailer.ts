export interface OutboundEmailPayload {
  to: string;
  subject: string;
  text: string;
}

export interface MailSendResult {
  sent: boolean;
  skipped: boolean;
  reason?: string;
}

/**
 * Optional SMTP mailer structure.
 * If SMTP_HOST / SMTP_USER / SMTP_PASS are not configured, logs and skips safely.
 * Never claims an email was sent when SMTP is not configured.
 */
export async function sendTransactionalEmail(
  payload: OutboundEmailPayload
): Promise<MailSendResult> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    console.info(
      `[Mailer] email not configured, skipped (to=${payload.to}, subject="${payload.subject}")`
    );
    return {
      sent: false,
      skipped: true,
      reason: "SMTP environment variables not configured",
    };
  }

  // SMTP transport hook ready for nodemailer when credentials are provisioned
  console.info(
    `[Mailer] SMTP host detected (${host}); wire nodemailer transport before production dispatch (to=${payload.to})`
  );
  return {
    sent: false,
    skipped: true,
    reason: "SMTP transport driver not yet attached",
  };
}

export async function sendStatusChangedEmail(params: {
  to: string;
  customerName: string;
  applicationCode: string;
  newStatus: string;
  note?: string | null;
}) {
  return sendTransactionalEmail({
    to: params.to,
    subject: `Application ${params.applicationCode} status updated to ${params.newStatus}`,
    text: `Hello ${params.customerName},\n\nYour application (${params.applicationCode}) status has been updated to ${params.newStatus}.${
      params.note ? `\nNote: ${params.note}` : ""
    }\n\nSign in to your client portal to view details.\n\nAusVisa Consultancy`,
  });
}

export async function sendPaymentVerifiedEmail(params: {
  to: string;
  customerName: string;
  invoiceNo: string;
  amountLabel: string;
  applicationCode: string;
}) {
  return sendTransactionalEmail({
    to: params.to,
    subject: `Payment Verified — Invoice ${params.invoiceNo}`,
    text: `Hello ${params.customerName},\n\nYour service charge payment of ${params.amountLabel} for application ${params.applicationCode} has been verified.\nInvoice No: ${params.invoiceNo}\n\nYou can view or print your invoice anytime from your client portal.\n\nAusVisa Consultancy`,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
}) {
  const result = await sendTransactionalEmail({
    to: params.to,
    subject: "Password Reset Request — AusVisa Consultancy",
    text: `Hello ${params.fullName},\n\nWe received a request to reset your password. Use the link below within 30 minutes (single-use):\n${params.resetUrl}\n\nIf you did not request this, you can safely ignore this email.\n\nAusVisa Consultancy`,
  });

  if (result.skipped) {
    // Server-side log only — never returned in API response or UI
    console.info(`[PasswordReset] SMTP not configured. Reset link for ${params.to}: ${params.resetUrl}`);
  }

  return result;
}
