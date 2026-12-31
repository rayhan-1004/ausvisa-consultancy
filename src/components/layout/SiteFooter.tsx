"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export function SiteFooter() {
  const siteSettings = useSiteSettings();
  const { lang } = useLanguage();
  const pathname = usePathname();
  const year = new Date().getFullYear();

  // Signed-in workspaces are tools, not marketing pages.
  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="bg-navy-950 text-slate-300 print:hidden">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11 shrink-0" />
              <div>
                <p className="text-xl font-semibold leading-tight text-white">
                  {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
                </p>
                <p className="text-sm text-slate-300">
                  {lang === "bn" ? siteSettings.taglineBn : siteSettings.tagline}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              {lang === "bn"
                ? "অস্ট্রেলিয়ান স্টুডেন্ট, স্কিলড, এমপ্লয়ার স্পন্সরড, ভিজিটর ও ফ্যামিলি ভিসা আবেদনের জন্য সুসংগঠিত ডকুমেন্টেশন ও পরামর্শ সেবা।"
                : "Structured eligibility review, document preparation, and private migration advisory for Australian study, skilled, employer-sponsored, visitor, and family pathways."}
            </p>
          </div>

          {/* Visa links */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-semibold text-white">
              {lang === "bn" ? "ভিসা ক্যাটাগরি" : "Visas"}
            </h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li>
                <Link href="/visas/student-visa-500" className="hover:text-white hover:underline">
                  {lang === "bn" ? "স্টুডেন্ট ভিসা (৫০০)" : "Student Visa (500)"}
                </Link>
              </li>
              <li>
                <Link href="/visas/skilled-independent-189" className="hover:text-white hover:underline">
                  {lang === "bn" ? "স্কিলড ইনডিপেন্ডেন্ট (১৮৯)" : "Skilled Independent (189)"}
                </Link>
              </li>
              <li>
                <Link href="/visas/skilled-nominated-190" className="hover:text-white hover:underline">
                  {lang === "bn" ? "স্কিলড নমিনেটেড (১৯০)" : "Skilled Nominated (190)"}
                </Link>
              </li>
              <li>
                <Link href="/visas/skills-in-demand-482" className="hover:text-white hover:underline">
                  {lang === "bn" ? "স্কিলস ইন ডিমান্ড (৪৮২)" : "Skills in Demand (482)"}
                </Link>
              </li>
              <li>
                <Link href="/visas/partner-visa-309-100" className="hover:text-white hover:underline">
                  {lang === "bn" ? "পার্টনার ভিসা (৩০৯/১০০)" : "Partner Visa (309/100)"}
                </Link>
              </li>
              <li>
                <Link href="/visas" className="font-medium text-gold-400 hover:text-gold-300 transition-colors">
                  {lang === "bn" ? "সব ১০টি ভিসা দেখুন" : "All 10 visas"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick links & Policies */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-base font-semibold text-white">
              {lang === "bn" ? "গুরুত্বপূর্ণ লিংক" : "Explore"}
            </h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li>
                <Link href="/eligibility" className="hover:text-white hover:underline">
                  {lang === "bn" ? "যোগ্যতা যাচাই" : "Check Eligibility"}
                </Link>
              </li>
              <li>
                <Link href="/book-consultation" className="hover:text-white hover:underline">
                  {lang === "bn" ? "পরামর্শ বুক করুন" : "Book a consultation"}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  {lang === "bn" ? "আমাদের সম্পর্কে" : "About Us"}
                </Link>
              </li>
              <li>
                <Link href="/success-stories" className="hover:text-white hover:underline">
                  {lang === "bn" ? "সাফল্যের গল্প" : "Success Stories"}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white hover:underline">
                  {lang === "bn" ? "ব্লগ ও গাইড" : "Blog & Guides"}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white hover:underline">
                  {lang === "bn" ? "প্রশ্নোত্তর" : "FAQ"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  {lang === "bn" ? "যোগাযোগ" : "Contact"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details from central config */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-semibold text-white">
              {lang === "bn" ? "যোগাযোগের ঠিকানা" : "Contact"}
            </h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <span>
                  {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <a
                  href={siteSettings.phoneHref}
                  className="hover:text-white hover:underline"
                >
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="break-all hover:text-white hover:underline"
                >
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span>
                  {lang === "bn" ? siteSettings.officeHoursBn : siteSettings.officeHours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory legal disclaimer */}
        <hr className="mt-12 border-white/15" />
        <p className="mt-6 max-w-5xl text-sm leading-relaxed text-slate-300">
          <span className="font-semibold text-white">
            {lang === "bn" ? "স্বাধীন বেসরকারি প্রতিষ্ঠান।" : "Independent private consultancy."}
          </span>{" "}
          {lang === "bn" ? siteSettings.disclaimerBn : siteSettings.disclaimerEn}
        </p>

        {/* Policy Links Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
          <Link href="/privacy" className="hover:text-white hover:underline">
            {lang === "bn" ? "গোপনীয়তা নীতি" : "Privacy Policy"}
          </Link>
          <Link href="/terms" className="hover:text-white hover:underline">
            {lang === "bn" ? "শর্তাবলি" : "Terms of Service"}
          </Link>
          <Link href="/refund-policy" className="hover:text-white hover:underline">
            {lang === "bn" ? "রিফান্ড নীতি" : "Refund Policy"}
          </Link>
          <Link href="/disclaimer" className="hover:text-white hover:underline">
            {lang === "bn" ? "আইনি ডিসক্লেইমার" : "Legal Disclaimer"}
          </Link>
        </div>

        <div className="mt-6 text-sm text-slate-300">
          <p>
            © {year} {siteSettings.agencyName}.{" "}
            {lang === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  );
}
