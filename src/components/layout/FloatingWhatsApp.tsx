"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export function FloatingWhatsApp() {
  const siteSettings = useSiteSettings();
  const { lang } = useLanguage();
  const pathname = usePathname();
  const isVisaDetailPage =
    pathname.startsWith("/visas/") && pathname !== "/visas";

  const message = encodeURIComponent(
    lang === "bn"
      ? "আসসালামু আলাইকুম, আমি অস্ট্রেলিয়ান ভিসা পরামর্শের জন্য কথা বলতে চাই।"
      : siteSettings.whatsappDefaultMessage
  );
  const href = `https://wa.me/${siteSettings.whatsappNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        lang === "bn" ? "হোয়াটসঅ্যাপে যোগাযোগ করুন" : "Chat on WhatsApp"
      }
      className={[
        "fixed right-3 z-50 inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-900 p-2.5 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 sm:px-4 sm:py-3",
        isVisaDetailPage ? "bottom-20" : "bottom-4",
      ].join(" ")}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">
        {lang === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp"}
      </span>
    </a>
  );
}
