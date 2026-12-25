"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface FaqItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
  category: string;
}

export function FaqPageClient({ faqs }: { faqs: FaqItem[] }) {
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");
  const [query, setQuery] = React.useState("");
  const [openId, setOpenId] = React.useState<string | null>(faqs[0]?.id ?? null);

  const categories = React.useMemo(() => {
    const set = new Set<string>();
    for (const f of faqs) set.add(f.category);
    return ["ALL", ...Array.from(set)];
  }, [faqs]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      if (selectedCategory !== "ALL" && f.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        f.question.toLowerCase().includes(q) ||
        (f.questionBn?.toLowerCase().includes(q) ?? false) ||
        f.answer.toLowerCase().includes(q) ||
        (f.answerBn?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [faqs, selectedCategory, query]);

  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "সাহায্য ও প্রশ্নোত্তর" : "Frequently Asked Questions"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "অস্ট্রেলিয়ান ভিসা সম্পর্কিত সাধারণ প্রশ্নোত্তর"
              : "Answers to Common Australian Visa Questions"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "ক্যাটাগরি অনুযায়ী প্রশ্ন খুঁজুন বা সার্চ করুন।"
              : "Search or filter by topic to learn how our private consultancy operates, how fees are structured, and what key subclasses require."}
          </p>
        </div>
      </section>

      <section
        data-source="database"
        className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={[
                    "rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                    active
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-border-subtle bg-white text-ink-700 hover:border-navy-900/40",
                  ].join(" ")}
                >
                  {cat === "ALL" ? (lang === "bn" ? "সব প্রশ্ন" : "All Topics") : cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={lang === "bn" ? "প্রশ্ন খুঁজুন" : "Search FAQs"}
              placeholder={lang === "bn" ? "প্রশ্ন খুঁজুন..." : "Search FAQs..."}
              className="h-11 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {filtered.length === 0 ? (
            <Card className="p-8 text-center text-sm text-ink-600">
              {lang === "bn"
                ? "কোনো প্রশ্ন পাওয়া যায়নি।"
                : "No FAQs matched your search."}
            </Card>
          ) : (
            filtered.map((faq) => {
              const isOpen = openId === faq.id;
              const q = lang === "bn" && faq.questionBn ? faq.questionBn : faq.question;
              const a = lang === "bn" && faq.answerBn ? faq.answerBn : faq.answer;

              return (
                <div
                  key={faq.id}
                  className="rounded-lg border border-border-subtle bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-gold-600">
                        {faq.category}
                      </span>
                      <span className="mt-0.5 block text-sm font-medium text-navy-900 sm:text-base">
                        {q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-gold-600 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-border-subtle/70 px-5 py-4 text-sm leading-relaxed text-ink-600">
                      {a}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-12 rounded-lg border border-border-subtle bg-navy-950 p-6 text-white sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-semibold">
                {lang === "bn"
                  ? "আপনার প্রশ্নটি এখানে নেই?"
                  : "Still Have a Specific Question?"}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {lang === "bn"
                  ? "আমাদের পরামর্শদাতাকে সরাসরি বার্তা পাঠান।"
                  : "Send your profile details to our advisory desk for tailored guidance."}
              </p>
            </div>
            <Link
              href="/contact"
              className={buttonClasses({ variant: "gold", size: "md" })}
            >
              {lang === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
