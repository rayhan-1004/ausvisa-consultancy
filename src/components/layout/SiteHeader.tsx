"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, Phone, X } from "lucide-react";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { buttonClasses } from "@/components/ui/Button";

interface SiteHeaderProps {
  sessionUser: {
    fullName: string;
    role: string;
    portalPath: string;
  } | null;
}

const navCopy = {
  en: {
    home: "Home",
    visas: "Visas",
    eligibility: "Eligibility",
    about: "About",
    blog: "Blog",
    faq: "FAQ",
    contact: "Contact",
    book: "Book Consultation",
    signIn: "Login",
    register: "Register",
    portal: "My Portal",
    privateTag: "Private Visa Advisory",
  },
  bn: {
    home: "হোম",
    visas: "ভিসা",
    eligibility: "যোগ্যতা যাচাই",
    about: "আমাদের সম্পর্কে",
    blog: "ব্লগ",
    faq: "প্রশ্নোত্তর",
    contact: "যোগাযোগ",
    book: "পরামর্শ বুক",
    signIn: "লগইন",
    register: "রেজিস্টার",
    portal: "পোর্টাল",
    privateTag: "বেসরকারি ভিসা পরামর্শ",
  },
};

export function SiteHeader({ sessionUser }: SiteHeaderProps) {
  const siteSettings = useSiteSettings();
  const { lang, toggleLang } = useLanguage();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const t = navCopy[lang];

  const navLinks = [
    { href: "/", label: t.home },
    { href: "/visas", label: t.visas },
    { href: "/eligibility", label: t.eligibility },
    { href: "/book-consultation", label: t.book },
    { href: "/about", label: t.about },
    { href: "/blog", label: t.blog },
    { href: "/faq", label: t.faq },
    { href: "/contact", label: t.contact },
  ];

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-white/95 backdrop-blur-sm">
      {/* Subtle top utility bar on desktop */}
      <div className="hidden border-b border-navy-800 bg-navy-950 text-xs text-slate-200 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
          <p className="truncate">
            {lang === "bn" ? siteSettings.taglineBn : siteSettings.tagline}
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <a
              href={siteSettings.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-gold-400 transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {siteSettings.phone}
            </a>
            <span className="text-white/25">|</span>
            <span>
              {lang === "bn" ? siteSettings.officeHoursBn : siteSettings.officeHours}
            </span>
          </div>
        </div>
      </div>

      {/* Main header bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-18 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy-900 font-serif text-base font-bold text-gold-400 ring-1 ring-gold-500/40">
            AV
          </span>
          <div className="min-w-0">
            <span className="block truncate font-serif text-base font-semibold leading-tight text-navy-900 sm:text-lg">
              {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
            </span>
            <span className="block truncate text-[11px] font-medium tracking-wide text-gold-600">
              {t.privateTag}
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-5 lg:flex"
        >
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "text-sm font-medium transition-colors",
                  active
                    ? "text-navy-900 underline decoration-gold-500 decoration-2 underline-offset-8"
                    : "text-ink-700 hover:text-navy-900",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language between English and Bangla"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-ivory-50 px-2.5 text-xs font-semibold text-navy-900 hover:border-gold-500 hover:bg-gold-100/50 transition-colors cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            <span>{lang === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2">
            {sessionUser ? (
              <Link
                href={sessionUser.portalPath}
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                {t.portal}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                >
                  {t.signIn}
                </Link>
                <Link
                  href="/register"
                  className={buttonClasses({ variant: "primary", size: "sm" })}
                >
                  {t.register}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle text-navy-900 hover:bg-ivory-100 lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-border-subtle bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={[
                  "rounded-md px-3 py-2.5 text-sm font-medium",
                  isActive(item.href)
                    ? "bg-navy-900 text-white"
                    : "text-navy-900 hover:bg-ivory-100",
                ].join(" ")}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-border-subtle pt-4">
            {sessionUser ? (
              <Link
                href={sessionUser.portalPath}
                onClick={() => setMobileOpen(false)}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                {t.portal} ({sessionUser.role})
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={buttonClasses({
                    variant: "secondary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  {t.signIn}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={buttonClasses({
                    variant: "primary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  {t.register}
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
