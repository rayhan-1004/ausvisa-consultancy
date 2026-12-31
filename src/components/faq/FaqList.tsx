"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Disclosure } from "@/components/ui/Disclosure";

export interface FaqListItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
}

/** One question open at a time; the first starts open. */
export function FaqList({
  faqs,
  headingLevel: Heading = "h3",
}: {
  faqs: FaqListItem[];
  headingLevel?: "h2" | "h3";
}) {
  const { lang } = useLanguage();
  const baseId = React.useId();
  const [openId, setOpenId] = React.useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="divide-y divide-border-subtle">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        const panelId = `${baseId}-${faq.id}`;
        return (
          <div key={faq.id}>
            <Heading>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-lg font-medium leading-snug text-navy-950 focus-visible:outline-2 focus-visible:outline-navy-900"
              >
                {lang === "bn" && faq.questionBn ? faq.questionBn : faq.question}
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-navy-700 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </Heading>
            <Disclosure open={isOpen} id={panelId}>
              <p className="max-w-prose pb-6 leading-relaxed text-ink-600">
                {lang === "bn" && faq.answerBn ? faq.answerBn : faq.answer}
              </p>
            </Disclosure>
          </div>
        );
      })}
    </div>
  );
}
