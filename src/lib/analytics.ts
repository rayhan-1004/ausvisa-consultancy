"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";

/**
 * Env-gated marketing event helper.
 * Fires ONLY when NEXT_PUBLIC_GA_ID or NEXT_PUBLIC_META_PIXEL_ID is configured.
 * Strictly NO PII (never pass name, phone, email, or passport numbers).
 */
function dispatchEvent(
  gaEvent: string,
  fbEvent: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  if (GA_ID && typeof window.gtag === "function") {
    window.gtag("event", gaEvent, params ?? {});
  }
  if (PIXEL_ID && typeof window.fbq === "function") {
    window.fbq("track", fbEvent, params ?? {});
  }
}

export function trackLeadSubmit(source: string) {
  dispatchEvent("generate_lead", "Lead", { source });
}

export function trackEligibilityComplete(interest: string, pointsScore?: number) {
  const params: Record<string, string | number> = { interest };
  if (typeof pointsScore === "number") params.points_score = pointsScore;
  dispatchEvent("eligibility_check_complete", "CompleteRegistration", params);
}

export function trackConsultationBooked(consultationType: string) {
  dispatchEvent("consultation_booked", "Schedule", {
    consultation_type: consultationType,
  });
}

export function trackApplicationSubmitted(visaSlug: string) {
  dispatchEvent("application_submitted", "SubmitApplication", {
    visa_slug: visaSlug,
  });
}

export function trackPaymentSubmitted(method: string) {
  dispatchEvent("payment_submitted", "InitiateCheckout", {
    payment_method: method,
  });
}
