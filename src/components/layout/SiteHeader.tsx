"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, Phone, X } from "lucide-react";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { buttonClasses } from "@/components/ui/Button";
import { LogoMark } from "@/components/layout/Logo";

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
    book: "Book a consultation",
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

  // The logo already goes home and booking has its own button on desktop.
  const desktopLinks = navLinks.filter(
    (item) => item.href !== "/" && item.href !== "/book-consultation"
  );

  const inPortal = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-white/95 backdrop-blur-sm">
      {/* Main header bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-18 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <LogoMark className="h-10 w-10 shrink-0" />
          <div className="min-w-0">
            <span className="block truncate text-lg font-semibold leading-tight text-navy-950 sm:text-xl">
              {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
            </span>
            <span className="block truncate text-[13px] leading-tight text-ink-600">
              {t.privateTag}
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {desktopLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "rounded-sm text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900",
                  active
                    ? "text-navy-900 underline decoration-2 underline-offset-8"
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
            className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-[0.95rem] font-medium text-navy-900 hover:bg-ivory-100 transition-colors cursor-pointer"
          >
            <Globe className="h-4 w-4 text-navy-700" aria-hidden="true" />
            <span>{lang === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <Link
              href={sessionUser ? sessionUser.portalPath : "/login"}
              className={buttonClasses({
                variant: sessionUser ? "primary" : "ghost",
                size: "sm",
              })}
            >
              {sessionUser ? t.portal : t.signIn}
            </Link>
            {inPortal ? null : (
              <Link
                href="/book-consultation"
                className={buttonClasses({ variant: "gold", size: "sm", className: "max-md:hidden" })}
              >
                {t.book}
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle text-navy-900 hover:bg-ivory-100 lg:hidden cursor-pointer"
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
                  "rounded-lg px-3 py-3 text-base font-medium",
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
                {t.portal}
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
            <a
              href={siteSettings.phoneHref}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 text-base font-medium text-navy-900"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {siteSettings.phone}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
