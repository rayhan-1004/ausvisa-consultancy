"use client";

import * as React from "react";
import { photos } from "@/config/photos";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { VisaDetailRecord } from "@/lib/public-data";
import { VISA_PURPOSES } from "@/lib/visa-purposes";
import { Button } from "@/components/ui/Button";
import { FilterPills } from "@/components/ui/FilterPills";
import { PageHero } from "@/components/ui/PageHero";
import { SearchField } from "@/components/ui/SearchField";
import { VisaRow } from "@/components/visas/VisaRow";

/** Lets "৫০০" find Subclass 500. */
function toLatinDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
}

export function VisasListClient({ visas }: { visas: VisaDetailRecord[] }) {
  const { lang } = useLanguage();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState<string>("ALL");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const qLatin = toLatinDigits(q);
    const purpose = VISA_PURPOSES.find((p) => p.key === group);
    return visas.filter((v) => {
      if (purpose && !purpose.categories.includes(v.category)) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        (v.titleBn?.toLowerCase().includes(q) ?? false) ||
        v.subclass.toLowerCase().includes(qLatin) ||
        v.shortDescription.toLowerCase().includes(q) ||
        (v.shortDescriptionBn?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [visas, group, query]);

  const options = [
    { key: "ALL", label: lang === "bn" ? "সব ভিসা" : "All visas" },
    ...VISA_PURPOSES.map((p) => ({ key: p.key, label: p.label[lang] })),
  ];

  return (
    <div className="w-full overflow-x-clip">
      <PageHero
        photo={photos.coastRoad}
        title={lang === "bn" ? "অস্ট্রেলিয়ান ভিসা ক্যাটাগরিসমূহ" : "Find your Australian visa"}
        intro={
          lang === "bn"
            ? "আপনার উদ্দেশ্য অনুযায়ী সঠিক অস্ট্রেলিয়ান ভিসা সাবক্লাস খুঁজুন এবং যোগ্যতার শর্ত, ধাপ ও ডকুমেন্ট চেকলিস্ট দেখুন।"
            : "Search by subclass number or by what you want to do. Each visa lists its criteria, steps and documents."
        }
      />

      <section
        data-source="database"
        className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_22rem] lg:items-center">
          <FilterPills
            label={lang === "bn" ? "উদ্দেশ্য অনুযায়ী বাছাই" : "Filter visas by purpose"}
            options={options}
            value={group}
            onChange={setGroup}
          />
          <SearchField
            label={lang === "bn" ? "ভিসা খুঁজুন" : "Search visas"}
            placeholder={lang === "bn" ? "যেমন ৫০০ বা স্টুডেন্ট" : "Try 500 or student"}
            value={query}
            onChange={setQuery}
          />
        </div>

        <p role="status" className="mt-8 text-ink-600">
          {lang === "bn"
            ? `${filtered.length.toLocaleString("bn-BD")}টি ভিসা দেখানো হচ্ছে`
            : `Showing ${filtered.length} of ${visas.length} visas`}
        </p>

        {filtered.length === 0 ? (
          <div className="mt-4 rounded-xl bg-ivory-100 p-8">
            <p className="text-lg font-medium text-navy-950">
              {lang === "bn"
                ? "আপনার খোঁজার সাথে মিল আছে এমন কোনো ভিসা পাওয়া যায়নি।"
                : "No visa matches that search."}
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setQuery("");
                setGroup("ALL");
              }}
            >
              {lang === "bn" ? "সব ভিসা দেখুন" : "Show all visas"}
            </Button>
          </div>
        ) : (
          <ul className="mt-2 border-t-2 border-navy-900">
            {filtered.map((visa) => (
              <VisaRow key={visa.id} visa={{ ...visa, documents: visa.documentRequirements }} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
