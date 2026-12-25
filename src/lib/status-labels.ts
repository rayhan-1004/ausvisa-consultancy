export type Lang = "en" | "bn";

export function formatPaymentStatus(status: string, lang: Lang): string {
  const map: Record<string, { en: string; bn: string }> = {
    PENDING_VERIFICATION: {
      en: "Pending Verification",
      bn: "যাচাই অপেক্ষমাণ",
    },
    PENDING: { en: "Pending", bn: "অপেক্ষমাণ" },
    VERIFIED: { en: "Verified", bn: "যাচাইকৃত" },
    PAID: { en: "Verified", bn: "যাচাইকৃত" },
    REJECTED: { en: "Rejected", bn: "বাতিল / প্রত্যাখ্যাত" },
    FAILED: { en: "Failed", bn: "ব্যর্থ" },
    REFUNDED: { en: "Refunded", bn: "ফেরতকৃত" },
  };
  const entry = map[status];
  return entry ? entry[lang] : status.replace(/_/g, " ");
}

export function formatPaymentMethod(method: string, lang: Lang): string {
  const map: Record<string, { en: string; bn: string }> = {
    BKASH: { en: "bKash", bn: "বিকাশ" },
    NAGAD: { en: "Nagad", bn: "নগদ" },
    BANK: { en: "Bank Transfer", bn: "ব্যাংক ট্রান্সফার" },
    CASH: { en: "Cash", bn: "নগদ (ক্যাশ)" },
    GATEWAY: { en: "Online Gateway", bn: "অনলাইন গেটওয়ে" },
  };
  const entry = map[method];
  return entry ? entry[lang] : method;
}

export function formatAppointmentStatus(status: string, lang: Lang): string {
  const map: Record<string, { en: string; bn: string }> = {
    PENDING: { en: "Pending", bn: "অপেক্ষমাণ" },
    CONFIRMED: { en: "Confirmed", bn: "নিশ্চিতকৃত" },
    RESCHEDULED: { en: "Rescheduled", bn: "পুনঃনির্ধারিত" },
    CANCELLED: { en: "Cancelled", bn: "বাতিলকৃত" },
    COMPLETED: { en: "Completed", bn: "সম্পন্ন" },
    NO_SHOW: { en: "No Show", bn: "অনুপস্থিত" },
  };
  const entry = map[status];
  return entry ? entry[lang] : status.replace(/_/g, " ");
}

export function formatAppointmentType(type: string, lang: Lang): string {
  if (type === "OFFICE_VISIT") {
    return lang === "bn" ? "অফিস ভিজিট" : "Office Visit";
  }
  return lang === "bn" ? "অনলাইন কল" : "Online Call";
}

export function formatDocumentStatus(status: string, lang: Lang): string {
  const map: Record<string, { en: string; bn: string }> = {
    PENDING: { en: "Pending Review", bn: "যাচাই অপেক্ষমাণ" },
    APPROVED: { en: "Approved", bn: "অনুমোদিত" },
    REJECTED: { en: "Rejected", bn: "পুনরায় আপলোড প্রয়োজন" },
  };
  const entry = map[status];
  return entry ? entry[lang] : status;
}

export function formatLeadStatus(status: string, lang: Lang): string {
  const map: Record<string, { en: string; bn: string }> = {
    NEW: { en: "New", bn: "নতুন" },
    CALLED: { en: "Called", bn: "কল করা হয়েছে" },
    INTERESTED: { en: "Interested", bn: "আগ্রহী" },
    APPLIED: { en: "Applied", bn: "আবেদন করেছে" },
    LOST: { en: "Lost", bn: "বন্ধ" },
  };
  const entry = map[status];
  return entry ? entry[lang] : status;
}
