"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink } from "lucide-react";
import { photos } from "@/config/photos";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { VisaDetailRecord } from "@/lib/public-data";
import { buttonClasses } from "@/components/ui/Button";
import { FaqList } from "@/components/faq/FaqList";
import { PageHero } from "@/components/ui/PageHero";
import { VisaCode } from "@/components/ui/VisaCode";
import { purposeForCategory, visaDisplayTitle } from "@/lib/visa-purposes";

interface VisaFaqItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
  category: string;
}

const sectionHeading = "text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl";

export function VisaDetailClient({
  visa,
  relatedVisas,
  faqs,
}: {
  visa: VisaDetailRecord;
  relatedVisas: VisaDetailRecord[];
  faqs: VisaFaqItem[];
}) {
  const { lang } = useLanguage();
  const purpose = purposeForCategory(visa.category);

  const title = visaDisplayTitle(visa, lang);
  const shortDesc =
    lang === "bn" && visa.shortDescriptionBn
      ? visa.shortDescriptionBn
      : visa.shortDescription;

  return (
    <div data-source="database" className="w-full overflow-x-clip pb-28 sm:pb-16">
      <PageHero
        photo={purpose?.photo ?? photos.harbourFerry}
        title={title}
        intro={shortDesc}
        before={
          <>
            <Link
              href="/visas"
              className="flex w-fit items-center gap-1.5 text-base font-medium text-navy-900 underline-offset-4 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {lang === "bn" ? "সব ভিসা" : "All visas"}
            </Link>
            <VisaCode subclass={visa.subclass} size="xl" className="mt-6 text-navy-900" />
          </>
        }
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={`/apply?visa=${visa.slug}`}
            className={buttonClasses({ variant: "gold", size: "lg" })}
          >
            {lang === "bn" ? "আবেদন শুরু করুন" : "Start application"}
          </Link>
          <Link
            href="/book-consultation"
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            {lang === "bn" ? "পরামর্শ বুক করুন" : "Book a consultation"}
          </Link>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            <section>
              <h2 className={sectionHeading}>{lang === "bn" ? "সংক্ষিপ্ত পরিচিতি" : "About this visa"}</h2>
              <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink-700">
                {visa.overview || visa.shortDescription}
              </p>
              {visa.processingTimeNote ? (
                <p className="mt-4 max-w-prose leading-relaxed text-ink-700">
                  <span className="font-semibold text-navy-950">
                    {lang === "bn" ? "প্রসেসিং সময়:" : "Processing time:"}
                  </span>{" "}
                  {visa.processingTimeNote}
                </p>
              ) : null}
            </section>

            <section>
              <h2 className={sectionHeading}>{lang === "bn" ? "কারা আবেদন করতে পারবেন" : "Who can apply"}</h2>
              <ul className="mt-4 grid gap-x-10 gap-y-3 leading-relaxed text-ink-700 sm:grid-cols-2">
                {visa.eligibility.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-navy-700" strokeWidth={3} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={sectionHeading}>{lang === "bn" ? "যেসব কাগজপত্র লাগবে" : "Documents you will need"}</h2>
              <p className="mt-2 max-w-prose leading-relaxed text-ink-600">
                {lang === "bn"
                  ? "আপনার প্রোফাইল অনুযায়ী অতিরিক্ত নথি প্রয়োজন হতে পারে।"
                  : "This is the baseline list. We confirm anything extra after your assessment."}
              </p>
              <ul className="mt-5 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-white px-5 sm:px-6">
                {visa.documentRequirements.map((doc) => (
                  <li key={doc.id} className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <p className="font-medium leading-snug text-navy-950">{doc.name}</p>
                      {doc.description ? (
                        <p className="mt-1 text-sm text-ink-600">{doc.description}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-sm text-ink-600">
                      {doc.isMandatory
                        ? lang === "bn" ? "আবশ্যিক" : "Required"
                        : lang === "bn" ? "প্রযোজ্য ক্ষেত্রে" : "If applicable"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={sectionHeading}>{lang === "bn" ? "ধাপে ধাপে প্রক্রিয়া" : "How it works"}</h2>
              <ol className="mt-6">
                {visa.processSteps.map((st, idx) => (
                  <li key={st.step} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7 last:pb-0">
                    {idx < visa.processSteps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-[1.1875rem] top-10 w-0.5 bg-navy-900/15"
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-lg font-bold text-white"
                    >
                      {st.step.toLocaleString(lang === "bn" ? "bn-BD" : "en")}
                    </span>
                    <div className="pt-1.5">
                      <h3 className="text-lg font-semibold leading-snug text-navy-950">{st.title}</h3>
                      <p className="mt-1 max-w-prose leading-relaxed text-ink-600">{st.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h2 className={sectionHeading}>{lang === "bn" ? "ফি" : "What it costs"}</h2>
              <dl className="mt-4 border-t-2 border-navy-900">
                <div className="grid gap-1 border-b border-border-subtle py-4 sm:grid-cols-[1fr_1fr] sm:gap-6">
                  <dt className="font-medium text-navy-950">
                    {lang === "bn" ? "অস্ট্রেলিয়ান সরকারি ভিসা ফি" : "Government visa charge"}
                  </dt>
                  <dd className="sm:text-right">
                    <span className="font-semibold text-navy-950">
                      {lang === "bn" ? "জমার আগে নিশ্চিত করা হয়" : "Confirmed before lodgement"}
                    </span>
                    <a
                      href="https://immi.homeaffairs.gov.au/visas/getting-a-visa/fees-and-charges/current-visa-pricing"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center gap-1 text-sm text-navy-800 underline underline-offset-4 sm:justify-end"
                    >
                      {lang === "bn" ? "হোম অ্যাফেয়ার্সের বর্তমান ফি" : "Current Home Affairs pricing"}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
                <div className="grid gap-1 border-b border-border-subtle py-4 sm:grid-cols-[1fr_1fr] sm:gap-6">
                  <dt className="font-medium text-navy-950">
                    {lang === "bn" ? "আমাদের কনসালট্যান্সি ফি" : "Our consultancy fee"}
                  </dt>
                  <dd className="sm:text-right">
                    <span className="font-semibold text-navy-950">
                      {visa.serviceChargeLabel ||
                        (lang === "bn" ? "মূল্যায়নের পর জানানো হয়" : "Quoted after assessment")}
                    </span>
                    <span className="mt-1 block text-sm text-ink-600">
                      {lang === "bn"
                        ? "কাজ শুরুর আগে লিখিত ফি এগ্রিমেন্ট দেওয়া হয়।"
                        : "You get a written quote before we start."}
                    </span>
                  </dd>
                </div>
              </dl>
              <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-600">
                {lang === "bn"
                  ? "সরকারি ভিসা ফি ও ইমিগ্রেশন নিয়মাবলি অস্ট্রেলিয়ান সরকার কর্তৃক যেকোনো সময় পরিবর্তিত হতে পারে। চূড়ান্ত সিদ্ধান্ত একমাত্র ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স গ্রহণ করে।"
                  : "Government visa charges and migration criteria may change at any time without notice. Visa decisions are made solely by the Australian Department of Home Affairs; no visa approval is guaranteed."}
              </p>
            </section>

            {faqs.length > 0 ? (
              <section>
                <h2 className={sectionHeading}>{lang === "bn" ? "সংশ্লিষ্ট প্রশ্ন" : "Common questions"}</h2>
                <div className="mt-2">
                  <FaqList faqs={faqs} />
                </div>
              </section>
            ) : null}
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-24">
              <div className="rounded-xl bg-navy-900 p-6 text-white">
                <h2 className="text-2xl font-semibold leading-tight">
                  {lang === "bn" ? "এই ভিসা আপনার জন্য কি না জানুন" : "See if this visa fits you"}
                </h2>
                <p className="mt-2 leading-relaxed text-slate-200">
                  {lang === "bn"
                    ? "তিনটি ছোট ধাপে প্রাথমিক মূল্যায়ন দেখুন, অথবা পরামর্শদাতার সাথে কথা বলুন।"
                    : "Get a first assessment in three short steps, or talk it through with a consultant."}
                </p>
                <div className="mt-5 space-y-3">
                  <Link
                    href="/eligibility"
                    className={buttonClasses({ variant: "gold", size: "md", className: "w-full" })}
                  >
                    {lang === "bn" ? "যোগ্যতা যাচাই করুন" : "Check eligibility"}
                  </Link>
                  <Link
                    href="/book-consultation"
                    className={buttonClasses({ variant: "outlineDark", size: "md", className: "w-full" })}
                  >
                    {lang === "bn" ? "পরামর্শ বুক করুন" : "Book a consultation"}
                  </Link>
                </div>
              </div>

              {relatedVisas.length > 0 ? (
                <div>
                  <h2 className="text-lg font-semibold text-navy-950">
                    {lang === "bn" ? "অন্যান্য ভিসা" : "Other visas to compare"}
                  </h2>
                  <ul className="mt-2 divide-y divide-border-subtle">
                    {relatedVisas.map((rel) => (
                      <li key={rel.id}>
                        <Link
                          href={`/visas/${rel.slug}`}
                          className="group flex items-center gap-4 py-3 text-navy-900"
                        >
                          <VisaCode subclass={rel.subclass} />
                          <span className="font-medium leading-tight group-hover:underline">
                            {visaDisplayTitle(rel, lang)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Apply / Book Consultation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm sm:hidden">
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/book-consultation"
            className={buttonClasses({
              variant: "secondary",
              size: "sm",
              className: "w-full text-xs",
            })}
          >
            {lang === "bn" ? "পরামর্শ বুক" : "Book a consultation"}
          </Link>
          <Link
            href={`/apply?visa=${visa.slug}`}
            className={buttonClasses({
              variant: "primary",
              size: "sm",
              className: "w-full text-xs",
            })}
          >
            {lang === "bn" ? "আবেদন শুরু করুন" : "Start application"}
          </Link>
        </div>
      </div>
    </div>
  );
}
