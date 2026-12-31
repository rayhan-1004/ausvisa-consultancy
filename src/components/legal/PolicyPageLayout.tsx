"use client";

import Link from "next/link";
import { siteSettings } from "@/config/site-settings";
import { PageHero } from "@/components/ui/PageHero";
import { useLanguage } from "@/components/i18n/LanguageProvider";

interface PolicySection {
  heading: string;
  paragraphs: string[];
}

export function PolicyPageLayout({
  titleEn,
  titleBn,
  updatedLabel,
  sections,
}: {
  titleEn: string;
  titleBn: string;
  updatedLabel: string;
  sections: PolicySection[];
}) {
  const { lang } = useLanguage();

  return (
    <div className="w-full overflow-x-clip">
      <PageHero
        title={lang === "bn" ? titleBn : titleEn}
        intro={`${siteSettings.agencyName}, ${updatedLabel.charAt(0).toLowerCase()}${updatedLabel.slice(1)}`}
      />

      <article className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        <div className="max-w-3xl">
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="text-2xl font-semibold text-navy-950">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="leading-relaxed text-ink-700"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-border-subtle pt-6 text-base text-ink-600">
            Questions about this policy?{" "}
            <Link
              href="/contact"
              className="font-semibold text-navy-900 underline underline-offset-4"
            >
              Contact {siteSettings.agencyName}
            </Link>{" "}
            at {siteSettings.email}.
          </div>
        </div>
      </article>
    </div>
  );
}
