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

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
    return null;
  }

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
        "animate-whatsapp-pulse fixed right-3 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-emerald-700 px-3.5 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-emerald-800 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 print:hidden sm:bottom-6 sm:right-6 sm:px-5",
        isVisaDetailPage ? "bottom-20" : "bottom-4",
      ].join(" ")}
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">
        {lang === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp"}
      </span>
    </a>
  );
}
