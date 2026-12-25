"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Info,
  Scale,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { VisaDetailRecord } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface VisaFaqItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
  category: string;
}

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
  const [openFaqId, setOpenFaqId] = React.useState<string | null>(
    faqs[0]?.id ?? null
  );

  const title = lang === "bn" && visa.titleBn ? visa.titleBn : visa.title;
  const shortDesc =
    lang === "bn" && visa.shortDescriptionBn
      ? visa.shortDescriptionBn
      : visa.shortDescription;

  return (
    <div data-source="database" className="w-full overflow-x-clip pb-28 sm:pb-16">
      {/* Top Breadcrumb + Hero */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            href="/visas"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-400 hover:text-gold-300 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "bn" ? "সব ভিসা ক্যাটাগরিতে ফিরে যান" : "Back to All Visa Pathways"}
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="gold">{visa.subclass}</Badge>
            <span className="rounded-sm border border-white/20 px-2.5 py-0.5 text-xs text-slate-200">
              {visa.category.replace("_", " ")}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {shortDesc}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/apply?visa=${visa.slug}`}
              className={buttonClasses({
                variant: "gold",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              {lang === "bn" ? "এখনই আবেদন করুন" : "Apply Now"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/book-consultation"
              className={buttonClasses({
                variant: "outlineDark",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content + Desktop Sticky Sidebar */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Overview & Who Can Apply */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn"
                    ? "সংক্ষিপ্ত পরিচিতি ও কারা আবেদন করতে পারবেন"
                    : "Overview & Who Can Apply"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-relaxed text-ink-700">
                <p>{visa.overview || visa.shortDescription}</p>
                {visa.processingTimeNote ? (
                  <div className="flex items-start gap-2.5 rounded-md border border-border-subtle bg-ivory-50 p-3.5 text-xs text-ink-700">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-navy-900">
                        {lang === "bn" ? "প্রসেসিং সময়সীমা:" : "Processing Time Note:"}
                      </strong>{" "}
                      {visa.processingTimeNote}
                    </span>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Eligibility Criteria */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn" ? "যোগ্যতার শর্তাবলি" : "Eligibility Criteria"}
                </CardTitle>
                <CardDescription>
                  {lang === "bn"
                    ? "এই সাবক্লাসের জন্য সাধারণ যোগ্যতার মানদণ্ড নিচে দেওয়া হলো।"
                    : "Core eligibility benchmarks assessed during your initial profile review."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm leading-relaxed text-ink-700">
                  {visa.eligibility.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-600">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Document Checklist */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FileCheck2
                    className="h-5 w-5 text-gold-600"
                    aria-hidden="true"
                  />
                  {lang === "bn" ? "প্রয়োজনীয় কাগজপত্রের চেকলিস্ট" : "Document Checklist"}
                </CardTitle>
                <CardDescription>
                  {lang === "bn"
                    ? "আবেদনকারীর ব্যক্তিগত প্রোফাইল অনুযায়ী অতিরিক্ত নথি প্রয়োজন হতে পারে।"
                    : "Baseline checklist loaded from our visa requirements register. Tailored items are confirmed after assessment."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border-subtle">
                  {visa.documentRequirements.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {doc.name}
                        </p>
                        {doc.description ? (
                          <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                            {doc.description}
                          </p>
                        ) : null}
                      </div>
                      <Badge
                        variant={doc.isMandatory ? "navy" : "neutral"}
                        className="w-fit shrink-0"
                      >
                        {doc.isMandatory
                          ? lang === "bn"
                            ? "আবশ্যিক"
                            : "Mandatory"
                          : lang === "bn"
                            ? "প্রযোজ্য ক্ষেত্রে"
                            : "If Applicable"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Step-by-Step Process */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn" ? "ধাপে ধাপে আবেদন প্রক্রিয়া" : "Step-by-Step Process"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-4">
                  {visa.processSteps.map((st) => (
                    <li
                      key={st.step}
                      className="flex items-start gap-3.5 rounded-md border border-border-subtle bg-ivory-50 p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-900 font-serif text-sm font-semibold text-gold-400">
                        {st.step}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-navy-900">
                          {st.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
                          {st.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Fees Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn" ? "ফি ও চার্জ কাঠামো" : "Fees & Transparency"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-md border border-border-subtle bg-ivory-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                      {lang === "bn"
                        ? "অস্ট্রেলিয়ান সরকারি ভিসা ফি"
                        : "Australian Government Visa Fee"}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-navy-900">
                      {lang === "bn"
                        ? "নিশ্চিত করা হবে — অফিসিয়াল সোর্স যাচাই করুন"
                        : "To be confirmed — check official source"}
                    </p>
                    <a
                      href="https://immi.homeaffairs.gov.au/visas/getting-a-visa/fees-and-charges/current-visa-pricing"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold-600 underline underline-offset-4 hover:text-navy-900"
                    >
                      immi.homeaffairs.gov.au
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="rounded-md border border-border-subtle bg-ivory-50 p-4">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                        {lang === "bn"
                          ? "আমাদের কনসালট্যান্সি চার্জ"
                          : "Consultancy Service Charge"}
                      </p>
                      {visa.isServiceChargeDemo ? (
                        <Badge variant="demo">DEMO</Badge>
                      ) : null}
                    </div>
                    <p className="mt-2 text-lg font-serif font-semibold text-navy-900">
                      {visa.serviceChargeLabel || "Quoted after assessment"}
                    </p>
                    <p className="mt-1 text-xs text-ink-600">
                      {lang === "bn"
                        ? "কাজ শুরুর আগে লিখিত ফি এগ্রিমেন্ট প্রদান করা হয়।"
                        : "Editable indicative demo figure. Written quote provided prior to engagement."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
                  <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
                  <span>
                    {lang === "bn"
                      ? "সরকারি ভিসা ফি ও ইমিগ্রেশন নিয়মাবলি অস্ট্রেলিয়ান সরকার কর্তৃক যেকোনো সময় পরিবর্তিত হতে পারে। চূড়ান্ত সিদ্ধান্ত একমাত্র ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স গ্রহণ করে।"
                      : "Government visa charges and migration criteria may change at any time without notice. Visa decisions are made solely by the Australian Department of Home Affairs; no visa approval is guaranteed."}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Visa FAQs */}
            {faqs.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">
                    {lang === "bn" ? "সংশ্লিষ্ট প্রশ্নোত্তর" : "Frequently Asked Questions"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {faqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    const q =
                      lang === "bn" && faq.questionBn ? faq.questionBn : faq.question;
                    const a =
                      lang === "bn" && faq.answerBn ? faq.answerBn : faq.answer;

                    return (
                      <div
                        key={faq.id}
                        className="rounded-md border border-border-subtle bg-ivory-50/60"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-navy-900 cursor-pointer"
                        >
                          <span>{q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-gold-600 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen ? (
                          <div className="border-t border-border-subtle/70 px-4 py-3 text-xs leading-relaxed text-ink-700 sm:text-sm">
                            {a}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ) : null}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-lg border border-gold-500/30 bg-navy-950 text-white shadow-sm lg:sticky lg:top-24">
              <div className="p-5 sm:p-6 pb-3">
                <Badge variant="gold" className="w-fit">
                  {visa.subclass}
                </Badge>
                <h2 className="mt-2 font-serif text-lg font-semibold tracking-tight text-white">
                  {lang === "bn"
                    ? "এই ভিসার জন্য যোগ্যতা যাচাই করুন"
                    : "Start Your Case Assessment"}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {lang === "bn"
                    ? "অ্যাকাউন্ট তৈরি করে আবেদন শুরু করুন অথবা আমাদের পরামর্শদাতার সাথে কথা বলুন।"
                    : "Register your client account to begin or book a private consultation to review your eligibility."}
                </p>
              </div>
              <div className="space-y-3 px-5 sm:px-6 pb-5 sm:pb-6">
                <Link
                  href={`/apply?visa=${visa.slug}`}
                  className={buttonClasses({
                    variant: "gold",
                    size: "lg",
                    className: "w-full",
                  })}
                >
                  {lang === "bn" ? "এখনই আবেদন করুন" : "Apply Now"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/book-consultation"
                  className={buttonClasses({
                    variant: "outlineDark",
                    size: "lg",
                    className: "w-full",
                  })}
                >
                  {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
                </Link>
              </div>
            </div>

            {/* Related Visas */}
            {relatedVisas.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    {lang === "bn" ? "অন্যান্য ভিসা ক্যাটাগরি" : "Related Visa Pathways"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {relatedVisas.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/visas/${rel.slug}`}
                      className="block rounded-md border border-border-subtle bg-ivory-50 p-3.5 transition-colors hover:border-gold-500"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">
                        {rel.subclass}
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-navy-900">
                        {lang === "bn" && rel.titleBn ? rel.titleBn : rel.title}
                      </p>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            ) : null}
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
            {lang === "bn" ? "পরামর্শ বুক" : "Book Consultation"}
          </Link>
          <Link
            href={`/apply?visa=${visa.slug}`}
            className={buttonClasses({
              variant: "primary",
              size: "sm",
              className: "w-full text-xs",
            })}
          >
            {lang === "bn" ? "আবেদন করুন" : "Apply Now"}
          </Link>
        </div>
      </div>
    </div>
  );
}
