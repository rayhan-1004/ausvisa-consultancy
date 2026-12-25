export interface SiteSettingsConfig {
  agencyName: string;
  agencyNameBn: string;
  tagline: string;
  taglineBn: string;
  phone: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  addressBn: string;
  officeHours: string;
  officeHoursBn: string;
  disclaimerEn: string;
  disclaimerBn: string;
}

const rawWhatsapp =
  process.env.NEXT_PUBLIC_AGENCY_WHATSAPP?.replace(/\D/g, "") ||
  "8801700000000";

const rawPhone = process.env.NEXT_PUBLIC_AGENCY_PHONE || "+880 1700-000000";

/**
 * Central site-settings configuration.
 * Update these values here (or via NEXT_PUBLIC_AGENCY_* env vars / SiteSetting DB table)
 * to rebrand the entire site from a single place.
 */
export const siteSettings: SiteSettingsConfig = {
  agencyName: process.env.NEXT_PUBLIC_AGENCY_NAME || "AusVisa Consultancy",
  agencyNameBn: "অস-ভিসা কনসালট্যান্সি",
  tagline: "Private Australian Visa & Migration Advisory",
  taglineBn: "বেসরকারি অস্ট্রেলিয়ান ভিসা ও মাইগ্রেশন পরামর্শ সেবা",
  phone: rawPhone,
  phoneHref: `tel:${rawPhone.replace(/[^+\d]/g, "")}`,
  whatsappNumber: rawWhatsapp,
  whatsappDisplay: rawPhone,
  whatsappDefaultMessage:
    "Hello, I would like to book an Australian visa consultation.",
  email:
    process.env.NEXT_PUBLIC_AGENCY_EMAIL ||
    "info@ausvisaconsultancy.example",
  address:
    process.env.NEXT_PUBLIC_AGENCY_ADDRESS ||
    "Level 8, Gulshan Avenue, Dhaka 1212, Bangladesh",
  addressBn: "লেভেল ৮, গুলশান এভিনিউ, ঢাকা ১২১২, বাংলাদেশ",
  officeHours: "Sat – Thu: 10:00 AM – 6:30 PM (BST)",
  officeHoursBn: "শনি – বৃহস্পতি: সকাল ১০:০০ – সন্ধ্যা ৬:৩০ (বিএসটি)",
  disclaimerEn:
    "AusVisa Consultancy is an independent private visa consultancy and is NOT affiliated with, endorsed by, or part of the Australian Government or the Department of Home Affairs. Official Australian visa information and direct application portals are available at immi.homeaffairs.gov.au. Visa decisions are made solely by the Australian Department of Home Affairs; we do not guarantee visa approval, processing times, or outcomes.",
  disclaimerBn:
    "অস-ভিসা কনসালট্যান্সি একটি স্বাধীন বেসরকারি ভিসা পরামর্শ প্রতিষ্ঠান এবং এটি অস্ট্রেলিয়ান সরকার বা ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স-এর সাথে কোনোভাবেই সম্পৃক্ত বা অনুমোদিত নয়। অফিসিয়াল অস্ট্রেলিয়ান ভিসার তথ্য immi.homeaffairs.gov.au-এ পাওয়া যায়। ভিসা অনুমোদনের চূড়ান্ত সিদ্ধান্ত একমাত্র অস্ট্রেলিয়ান ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স গ্রহণ করে; আমরা কোনো ভিসা অনুমোদনের গ্যারান্টি প্রদান করি না।",
};

export function getWhatsAppUrl(customMessage?: string): string {
  const message = encodeURIComponent(
    customMessage || siteSettings.whatsappDefaultMessage
  );
  return `https://wa.me/${siteSettings.whatsappNumber}?text=${message}`;
}
