"use client";

import * as React from "react";
import Link from "next/link";
import { FaqList } from "@/components/faq/FaqList";
import { FilterPills } from "@/components/ui/FilterPills";
import { PageHero } from "@/components/ui/PageHero";
import { SearchField } from "@/components/ui/SearchField";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { buttonClasses } from "@/components/ui/Button";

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
      <PageHero
        title={
          lang === "bn"
            ? "অস্ট্রেলিয়ান ভিসা সম্পর্কিত সাধারণ প্রশ্নোত্তর"
            : "Australian visa questions, answered"
        }
        intro={
          lang === "bn"
            ? "ক্যাটাগরি অনুযায়ী প্রশ্ন খুঁজুন বা সার্চ করুন।"
            : "How we work, how fees are split and what the main visas require."
        }
      />

      <section
        data-source="database"
        className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
          <FilterPills
            label={lang === "bn" ? "প্রশ্নের বিষয়" : "Question topics"}
            options={categories.map((cat) => ({
              key: cat,
              label: cat === "ALL" ? (lang === "bn" ? "সব প্রশ্ন" : "All topics") : cat,
            }))}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
          <SearchField
            label={lang === "bn" ? "প্রশ্ন খুঁজুন" : "Search questions"}
            placeholder={lang === "bn" ? "প্রশ্ন খুঁজুন" : "Search questions"}
            value={query}
            onChange={setQuery}
          />
        </div>

        <div className="mt-8 border-t-2 border-navy-900">
          {filtered.length === 0 ? (
            <p className="py-8 text-lg text-ink-700">
              {lang === "bn"
                ? "কোনো প্রশ্ন পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।"
                : "No question matches that search. Try a different word."}
            </p>
          ) : (
            <FaqList faqs={filtered} headingLevel="h2" />
          )}
        </div>

        <div className="mt-12 rounded-xl bg-navy-900 p-6 text-white sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-semibold">
                {lang === "bn"
                  ? "আপনার প্রশ্নটি এখানে নেই?"
                  : "Have a different question?"}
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
              {lang === "bn" ? "যোগাযোগ করুন" : "Contact us"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
