"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileText, Search } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { VisaDetailRecord } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

const FILTER_GROUPS = [
  { key: "ALL", labelEn: "All Visas", labelBn: "সব ভিসা" },
  { key: "STUDY", labelEn: "Study", labelBn: "শিক্ষা" },
  { key: "VISIT", labelEn: "Visit", labelBn: "ভ্রমণ" },
  { key: "SKILLED", labelEn: "Skilled", labelBn: "দক্ষ অভিবাসন" },
  { key: "WORK", labelEn: "Work", labelBn: "ওয়ার্ক ও গ্র্যাজুয়েট" },
  { key: "FAMILY", labelEn: "Family", labelBn: "পারিবারিক" },
] as const;

function matchesGroup(category: string, group: string): boolean {
  if (group === "ALL") return true;
  if (group === "WORK") {
    return category === "EMPLOYER_SPONSORED" || category === "GRADUATE";
  }
  return category === group;
}

export function VisasListClient({ visas }: { visas: VisaDetailRecord[] }) {
  const { lang } = useLanguage();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState<string>("ALL");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return visas.filter((v) => {
      if (!matchesGroup(v.category, group)) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        (v.titleBn?.toLowerCase().includes(q) ?? false) ||
        v.subclass.toLowerCase().includes(q) ||
        v.shortDescription.toLowerCase().includes(q) ||
        (v.shortDescriptionBn?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [visas, group, query]);

  return (
    <div className="w-full overflow-x-clip">
      {/* Page Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "অস্ট্রেলিয়ান ভিসা ডিরেক্টরি" : "Australian Visa Directory"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "অস্ট্রেলিয়ান ভিসা ক্যাটাগরি ও গাইড"
              : "Australian Visa Pathways"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "প্রতিটি সাবক্লাসের যোগ্যতা, ডকুমেন্ট চেকলিস্ট, ধাপ এবং ফি কাঠামো দেখুন। সরকারি ভিসা ফি আবেদনের আগে ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্সের অফিসিয়াল তালিকা অনুযায়ী নিশ্চিত করা হয়।"
              : "Browse all ten core Australian visa subclasses we advise on. Open any pathway for eligibility criteria, step-by-step workflow, document checklists, and fee transparency."}
          </p>
        </div>
      </section>

      {/* Search + Category Filter + Cards */}
      <section
        data-source="database"
        className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category pills */}
          <div
            role="tablist"
            aria-label="Visa category filter"
            className="flex flex-wrap gap-2"
          >
            {FILTER_GROUPS.map((item) => {
              const active = group === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGroup(item.key)}
                  className={[
                    "rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                    active
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-border-subtle bg-white text-ink-700 hover:border-navy-900/40 hover:text-navy-900",
                  ].join(" ")}
                >
                  {lang === "bn" ? item.labelBn : item.labelEn}
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={lang === "bn" ? "ভিসা খুঁজুন" : "Search visas"}
              placeholder={
                lang === "bn"
                  ? "সাবক্লাস বা ভিসার নাম লিখুন (যেমন ৫০০, ১৮৯)..."
                  : "Search by subclass or keyword (e.g. 500, 189)..."
              }
              className="h-11 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
        </div>

        <p className="mt-5 text-xs font-medium text-ink-600">
          {lang === "bn"
            ? `${filtered.length}টি ভিসা দেখানো হচ্ছে`
            : `Showing ${filtered.length} of ${visas.length} visa pathways`}
        </p>

        {filtered.length === 0 ? (
          <Card className="mt-6 p-8 text-center">
            <p className="text-sm text-ink-600">
              {lang === "bn"
                ? "আপনার খোঁজার সাথে মিল রয়েছে এমন কোনো ভিসা পাওয়া যায়নি।"
                : "No visa pathways matched your search. Try another subclass or clear filters."}
            </p>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {filtered.map((visa) => {
              const title =
                lang === "bn" && visa.titleBn ? visa.titleBn : visa.title;
              const desc =
                lang === "bn" && visa.shortDescriptionBn
                  ? visa.shortDescriptionBn
                  : visa.shortDescription;

              return (
                <Card
                  key={visa.id}
                  className="flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <div>
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="navy">{visa.subclass}</Badge>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600">
                          <FileText
                            className="h-3.5 w-3.5 text-gold-600"
                            aria-hidden="true"
                          />
                          {lang === "bn"
                            ? `${visa.documentRequirements.length}টি ডকুমেন্ট`
                            : `${visa.documentRequirements.length} checklist items`}
                        </span>
                      </div>
                      <CardTitle className="mt-3 text-xl">
                        <Link
                          href={`/visas/${visa.slug}`}
                          className="hover:text-gold-600 transition-colors"
                        >
                          {title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="mt-1.5">{desc}</CardDescription>
                    </CardHeader>

                    <CardContent>
                      <div className="grid grid-cols-1 gap-2.5 rounded-md border border-border-subtle bg-ivory-50 p-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-ink-600">
                            {lang === "bn" ? "সরকারি ভিসা ফি" : "Govt. Visa Fee"}
                          </p>
                          <p className="mt-1 font-medium text-navy-900">
                            {lang === "bn"
                              ? "নিশ্চিত করা হবে — অফিসিয়াল সোর্স দেখুন"
                              : "To be confirmed — check official source"}
                          </p>
                        </div>
                        <div className="sm:border-l sm:border-border-subtle sm:pl-3">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold uppercase tracking-wider text-ink-600">
                              {lang === "bn" ? "কনসালট্যান্সি ফি" : "Service Charge"}
                            </p>
                            {visa.isServiceChargeDemo ? (
                              <Badge variant="demo" className="px-1.5 py-0 text-[10px]">
                                DEMO
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-1 font-semibold text-navy-900">
                            {visa.serviceChargeLabel || "Upon assessment"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </div>

                  <CardFooter className="flex-wrap">
                    <Link
                      href={`/visas/${visa.slug}`}
                      className={buttonClasses({ variant: "primary", size: "sm" })}
                    >
                      {lang === "bn" ? "বিস্তারিত দেখুন" : "View Full Details"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/book-consultation"
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
