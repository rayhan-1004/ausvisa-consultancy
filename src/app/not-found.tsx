"use client";

import Link from "next/link";
import { ArrowLeft, Compass, Phone } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  const { lang } = useLanguage();

  return (
    <section className="flex flex-1 items-center justify-center bg-ivory-50 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-lg rounded-xl border border-border-subtle bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-950 text-gold-400">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-gold-600">
          404 — {lang === "bn" ? "পৃষ্ঠা পাওয়া যায়নি" : "Page Not Found"}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900">
          {lang === "bn"
            ? "আপনি যে পৃষ্ঠাটি খুঁজছেন তা পাওয়া যায়নি"
            : "We couldn’t find that page"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          {lang === "bn"
            ? "লিংকটি পুরোনো হতে পারে অথবা পৃষ্ঠাটি সরানো হয়েছে। আমাদের ভিসা পথগুলো দেখুন অথবা সরাসরি যোগাযোগ করুন।"
            : "The link may be outdated or the page may have moved. Explore our Australian visa pathways or get in touch with our team."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={buttonClasses({ variant: "primary", size: "md" })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {lang === "bn" ? "হোম পেজে যান" : "Back to Home"}
          </Link>
          <Link
            href="/contact"
            className={buttonClasses({ variant: "secondary", size: "md" })}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {lang === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
          </Link>
        </div>
      </div>
    </section>
  );
}
