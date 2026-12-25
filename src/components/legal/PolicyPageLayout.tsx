"use client";

import Link from "next/link";
import { siteSettings } from "@/config/site-settings";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Card } from "@/components/ui/Card";

interface PolicySection {
  heading: string;
  paragraphs: string[];
}

export function PolicyPageLayout({
  eyebrowEn,
  eyebrowBn,
  titleEn,
  titleBn,
  updatedLabel,
  sections,
}: {
  eyebrowEn: string;
  eyebrowBn: string;
  titleEn: string;
  titleBn: string;
  updatedLabel: string;
  sections: PolicySection[];
}) {
  const { lang } = useLanguage();

  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? eyebrowBn : eyebrowEn}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn" ? titleBn : titleEn}
          </h1>
          <p className="mt-2 text-xs text-slate-300">
            {siteSettings.agencyName} • {updatedLabel}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        <Card className="p-6 sm:p-10">
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-ink-700 sm:text-base"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-border-subtle pt-6 text-xs text-ink-600">
            Questions about this policy?{" "}
            <Link
              href="/contact"
              className="font-semibold text-navy-900 underline decoration-gold-500 underline-offset-4"
            >
              Contact {siteSettings.agencyName}
            </Link>{" "}
            at {siteSettings.email}.
          </div>
        </Card>
      </article>
    </div>
  );
}
