"use client";

import Link from "next/link";
import { Mail, MapPin, Phone, Scale } from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export function SiteFooter() {
  const { lang } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-gold-500 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-navy-900 font-serif text-base font-bold text-gold-400 ring-1 ring-gold-500/40">
                AV
              </span>
              <div>
                <p className="font-serif text-lg font-semibold text-white">
                  {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
                </p>
                <p className="text-xs text-gold-400">
                  {lang === "bn" ? siteSettings.taglineBn : siteSettings.tagline}
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              {lang === "bn"
                ? "অস্ট্রেলিয়ান স্টুডেন্ট, স্কিলড, এমপ্লয়ার স্পন্সরড, ভিজিটর ও ফ্যামিলি ভিসা আবেদনের জন্য সুসংগঠিত ডকুমেন্টেশন ও পরামর্শ সেবা।"
                : "Structured eligibility review, document preparation, and private migration advisory for Australian study, skilled, employer-sponsored, visitor, and family pathways."}
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gold-400">
              {lang === "bn" ? "গুরুত্বপূর্ণ লিংক" : "Navigation"}
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#visas" className="hover:text-white transition-colors">
                  {lang === "bn" ? "ভিসা ক্যাটাগরি" : "Visa Pathways"}
                </Link>
              </li>
              <li>
                <Link href="/#process" className="hover:text-white transition-colors">
                  {lang === "bn" ? "আবেদন প্রক্রিয়া" : "How We Work"}
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition-colors">
                  {lang === "bn" ? "সাধারণ প্রশ্নোত্তর" : "Common Questions"}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  {lang === "bn" ? "ক্লায়েন্ট ও স্টাফ লগইন" : "Client & Staff Portal"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details from central config */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gold-400">
              {lang === "bn" ? "যোগাযোগের ঠিকানা" : "Advisory Desk"}
            </h2>
            <ul className="space-y-2.5 text-sm">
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
                  className="hover:text-white transition-colors"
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
                  className="break-all hover:text-white transition-colors"
                >
                  {siteSettings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Legal Disclaimer */}
        <div className="mt-10 rounded-lg border border-white/10 bg-navy-900/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Scale
              className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs leading-relaxed text-slate-300">
              <p className="font-semibold uppercase tracking-wider text-gold-400">
                {lang === "bn"
                  ? "আইনি ডিসক্লেইমার (বেসরকারি প্রতিষ্ঠান)"
                  : "Important Legal Notice — Independent Private Consultancy"}
              </p>
              <p>
                {lang === "bn"
                  ? siteSettings.disclaimerBn
                  : siteSettings.disclaimerEn}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {year} {siteSettings.agencyName}.{" "}
            {lang === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>
          <p>
            {lang === "bn"
              ? "অফিসিয়াল তথ্য: immi.homeaffairs.gov.au"
              : "Official Australian Government portal: immi.homeaffairs.gov.au"}
          </p>
        </div>
      </div>
    </footer>
  );
}
