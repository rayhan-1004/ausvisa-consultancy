"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { visaDisplayTitle } from "@/lib/visa-purposes";
import type { VisaProcessStep } from "@/data/visa-seed-data";
import { buttonClasses } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { VisaCode } from "@/components/ui/VisaCode";

export interface VisaRowItem {
  id: string;
  slug: string;
  subclass: string;
  title: string;
  titleBn: string | null;
  shortDescription: string;
  shortDescriptionBn: string | null;
  eligibility: string[];
  processSteps: VisaProcessStep[];
  documents: { name: string; description: string | null; isMandatory: boolean }[];
  governmentFeeNote: string;
  serviceChargeLabel: string | null;
}

const copy = {
  en: {
    ourFee: "Our fee",
    govtFee: "Government fee",
    onAssessment: "Quoted after assessment",
    documents: (n: number) => `${n} documents`,
    preview: "Requirements",
    details: "Full details",
    apply: "Apply",
    eligibility: "Who can apply",
    steps: "How it works",
    docs: "Documents you will need",
    optional: "if applicable",
  },
  bn: {
    ourFee: "আমাদের ফি",
    govtFee: "সরকারি ফি",
    onAssessment: "মূল্যায়নের পর জানানো হয়",
    documents: (n: number) => `${n.toLocaleString("bn-BD")}টি ডকুমেন্ট`,
    preview: "শর্ত ও কাগজপত্র",
    details: "বিস্তারিত",
    apply: "আবেদন",
    eligibility: "কারা আবেদন করতে পারবেন",
    steps: "আবেদনের ধাপ",
    docs: "যেসব কাগজপত্র লাগবে",
    optional: "প্রযোজ্য ক্ষেত্রে",
  },
};

export function VisaRow({ visa }: { visa: VisaRowItem }) {
  const { lang } = useLanguage();
  const t = copy[lang];
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();

  const title = visaDisplayTitle(visa, lang);
  const desc =
    lang === "bn" && visa.shortDescriptionBn
      ? visa.shortDescriptionBn
      : visa.shortDescription;

  return (
    <li className="group/row @container border-t border-border-subtle transition-all duration-300 hover:bg-white/80 first:border-t-0">
      <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 transition-transform duration-300 group-hover/row:translate-x-1 @2xl:gap-x-6 @2xl:grid-cols-[9rem_minmax(0,1fr)_auto]">
        <VisaCode subclass={visa.subclass} size="row" className="self-start pt-0.5 text-navy-900" />

        <div className="min-w-0">
          <h3 className="text-xl font-semibold leading-snug text-navy-950">
            <Link
              href={`/visas/${visa.slug}`}
              className="underline-offset-4 hover:underline focus-visible:underline"
            >
              {title}
            </Link>
          </h3>
          <p className="mt-1 max-w-prose text-[0.95rem] leading-relaxed text-ink-600">
            {desc}
          </p>
          <p className="mt-2 text-sm text-ink-700">
            {t.ourFee}:{" "}
            <span className="font-semibold text-navy-900">
              {visa.serviceChargeLabel || t.onAssessment}
            </span>
          </p>
        </div>

        <div className="col-start-2 flex items-start gap-2 @2xl:col-start-3 @2xl:justify-end">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls={panelId}
            className={buttonClasses({ variant: "ghost", size: "sm", className: "-ml-3.5 @2xl:ml-0" })}
          >
            {t.preview}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          <Link
            href={`/apply?visa=${visa.slug}`}
            aria-label={`${t.apply}: ${title}`}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            {t.apply}
          </Link>
        </div>
      </div>

      <Disclosure open={open} id={panelId}>
        <div className="mb-6 grid gap-8 rounded-lg bg-ivory-100 p-5 text-sm leading-relaxed text-ink-700 @2xl:grid-cols-2 @2xl:p-7">
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-navy-950">{t.eligibility}</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 marker:text-navy-700">
                {visa.eligibility.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-navy-950">{t.steps}</h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 marker:font-semibold marker:text-navy-700">
                {visa.processSteps.map((step) => (
                  <li key={step.step}>
                    <span className="font-medium text-navy-950">{step.title}.</span>{" "}
                    {step.description}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-navy-950">
              {t.docs} ({t.documents(visa.documents.length)})
            </h4>
            <ul className="mt-2 divide-y divide-navy-900/10">
              {visa.documents.map((doc) => (
                <li key={doc.name} className="py-2">
                  <span className="font-medium text-navy-950">{doc.name}</span>
                  {doc.isMandatory ? null : ` (${t.optional})`}
                  {doc.description ? (
                    <span className="block text-ink-600">{doc.description}</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-navy-900/10 pt-3">
              {t.govtFee}: {visa.governmentFeeNote}
            </p>
            <Link
              href={`/visas/${visa.slug}`}
              className="mt-3 inline-block font-semibold text-navy-900 underline underline-offset-4"
            >
              {t.details}
            </Link>
          </div>
        </div>
      </Disclosure>
    </li>
  );
}
