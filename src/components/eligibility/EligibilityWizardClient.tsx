"use client";

import * as React from "react";
import { trackEligibilityComplete } from "@/lib/analytics";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Calendar,
  CheckCircle2,
  RotateCcw,
  Scale,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  isValidBangladeshMobile,
  type EducationLevelKey,
  type EnglishBandKey,
  type EnglishTestTypeKey,
  type MaritalStatusKey,
  type PartnerPointsKey,
  type RecommendedVisa,
  type SkilledPointsResult,
  type StateNominationInterestKey,
  type VisaInterestKey,
} from "@/lib/points-calculator";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface EligibilityFormState {
  visaInterest: VisaInterestKey | "";
  age: string;
  maritalStatus: MaritalStatusKey;
  education: EducationLevelKey;
  englishTestType: EnglishTestTypeKey;
  englishBand: EnglishBandKey;
  overseasExperienceYears: string;
  australianExperienceYears: string;
  occupationField: string;
  australianStudyCompleted: boolean;
  partnerPointsOption: PartnerPointsKey;
  stateNominationInterest: StateNominationInterestKey;
  fullName: string;
  phone: string;
  email: string;
  preferredContact: "PHONE" | "WHATSAPP" | "EMAIL";
  companyWebsite: string;
}

const INITIAL_STATE: EligibilityFormState = {
  visaInterest: "",
  age: "28",
  maritalStatus: "SINGLE",
  education: "BACHELOR_OR_MASTER",
  englishTestType: "IELTS",
  englishBand: "PROFICIENT",
  overseasExperienceYears: "3",
  australianExperienceYears: "0",
  occupationField: "",
  australianStudyCompleted: false,
  partnerPointsOption: "PARTNER_ENGLISH_ONLY",
  stateNominationInterest: "BOTH",
  fullName: "",
  phone: "",
  email: "",
  preferredContact: "WHATSAPP",
  companyWebsite: "",
};

const VISA_OPTIONS: {
  key: VisaInterestKey;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
}[] = [
  {
    key: "STUDENT_500",
    titleEn: "Student Visa (Subclass 500)",
    titleBn: "স্টুডেন্ট ভিসা (সাবক্লাস ৫০০)",
    descEn: "Higher education, bachelor, master, or VET study in Australia.",
    descBn: "অস্ট্রেলিয়ায় উচ্চশিক্ষা বা ভোকেশনাল কোর্স।",
  },
  {
    key: "VISITOR_600",
    titleEn: "Visitor Visa (Subclass 600)",
    titleBn: "ভিজিটর ভিসা (সাবক্লাস ৬০০)",
    descEn: "Short-term tourism, family visit, or business trips.",
    descBn: "ভ্রমণ, পারিবারিক সাক্ষাৎ বা ব্যবসায়িক সফর।",
  },
  {
    key: "SKILLED_PR",
    titleEn: "Skilled / PR (189 / 190 / 491)",
    titleBn: "স্কিলড / পিআর (১৮৯ / ১৯০ / ৪৯১)",
    descEn: "Points-tested independent, state-nominated, or regional skilled migration.",
    descBn: "পয়েন্ট-ভিত্তিক দক্ষ অভিবাসন ও স্থায়ী বসবাস।",
  },
  {
    key: "WORK_482_186",
    titleEn: "Work / Employer Sponsored (482 / 186)",
    titleBn: "ওয়ার্ক / এমপ্লয়ার স্পন্সরড (৪৮২ / ১৮৬)",
    descEn: "Employer-sponsored work visas with Australian job offers.",
    descBn: "অস্ট্রেলিয়ান নিয়োগকর্তার স্পন্সরশিপে কাজের ভিসা।",
  },
  {
    key: "PARTNER",
    titleEn: "Partner Visa (309 / 100)",
    titleBn: "পার্টনার ভিসা (৩০৯ / ১০০)",
    descEn: "Spouse or de facto partner of an Australian citizen or PR.",
    descBn: "অস্ট্রেলিয়ান নাগরিক বা পিআর-এর জীবনসঙ্গী।",
  },
  {
    key: "NOT_SURE",
    titleEn: "Not Sure Yet",
    titleBn: "এখনো নিশ্চিত নই",
    descEn: "Compare realistic pathways based on your age, study, and work profile.",
    descBn: "আপনার প্রোফাইল অনুযায়ী সম্ভাব্য উপযুক্ত ভিসা জানুন।",
  },
];

export function EligibilityWizardClient() {
  const { lang } = useLanguage();
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [form, setForm] = React.useState<EligibilityFormState>(INITIAL_STATE);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<{
    leadId: string;
    points: SkilledPointsResult;
    recommendedVisas: RecommendedVisa[];
  } | null>(null);

  function updateField<K extends keyof EligibilityFormState>(
    key: K,
    value: EligibilityFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function validateStep(currentStep: 1 | 2 | 3): string | null {
    if (currentStep === 1) {
      if (!form.visaInterest) {
        return lang === "bn"
          ? "অনুগ্রহ করে একটি ভিসা ক্যাটাগরি নির্বাচন করুন।"
          : "Please select the visa pathway you are interested in.";
      }
      return null;
    }

    if (currentStep === 2) {
      const ageNum = Number(form.age);
      if (!Number.isInteger(ageNum) || ageNum < 16 || ageNum > 80) {
        return lang === "bn"
          ? "সঠিক বয়স (১৬ থেকে ৮০) লিখুন।"
          : "Please enter a valid age between 16 and 80.";
      }
      const overseasExp = Number(form.overseasExperienceYears);
      const auExp = Number(form.australianExperienceYears);
      if (
        Number.isNaN(overseasExp) ||
        overseasExp < 0 ||
        overseasExp > 50 ||
        Number.isNaN(auExp) ||
        auExp < 0 ||
        auExp > 50
      ) {
        return lang === "bn"
          ? "সঠিক কর্মঅভিজ্ঞতার বছর লিখুন।"
          : "Please enter valid years of work experience (0–50).";
      }
      return null;
    }

    if (form.fullName.trim().length < 2) {
      return lang === "bn"
        ? "আপনার পূর্ণ নাম লিখুন।"
        : "Please enter your full name.";
    }
    if (!isValidBangladeshMobile(form.phone)) {
      return lang === "bn"
        ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01712345678 বা +8801712345678)।"
        : "Please enter a valid Bangladesh mobile number (e.g. 01712345678 or +8801712345678).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return lang === "bn"
        ? "সঠিক ইমেইল ঠিকানা লিখুন।"
        : "Please enter a valid email address.";
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((prev) => (prev === 1 ? 2 : 3));
  }

  function handleBack() {
    setError(null);
    setStep((prev) => (prev === 3 ? 2 : 1));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const err = validateStep(3);
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
          overseasExperienceYears: Number(form.overseasExperienceYears),
          australianExperienceYears: Number(form.australianExperienceYears),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit eligibility check.");
        setIsSubmitting(false);
        return;
      }

      trackEligibilityComplete(form.visaInterest, data.points?.baseScore);
      setResult({
        leadId: data.leadId,
        points: data.points,
        recommendedVisas: data.recommendedVisas,
      });
    } catch {
      setError("Network error while calculating eligibility. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetWizard() {
    setResult(null);
    setStep(1);
    setError(null);
  }

  const showSkilledBreakdown =
    form.visaInterest === "SKILLED_PR" || form.visaInterest === "NOT_SURE";

  const progressPercent = result ? 100 : step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="w-full overflow-x-clip">
      {/* Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-sm border border-gold-400/35 bg-navy-900 px-3 py-1 text-xs font-medium text-gold-400">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "bn"
              ? "প্রাথমিক যোগ্যতা ও পয়েন্ট ক্যালকুলেটর"
              : "Primary Assessment & Skilled Points Estimator"}
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "অস্ট্রেলিয়ান ভিসা যোগ্যতা যাচাই করুন"
              : "Check Your Australian Visa Eligibility"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "তিনটি সহজ ধাপে আপনার প্রোফাইল দিন এবং আনুমানিক স্কিলড পয়েন্ট ব্রেকডাউনসহ প্রাথমিক ভিসা সুপারিশ দেখুন।"
              : "Complete three short steps to receive an instant primary assessment, estimated skilled points breakdown, and recommended Australian visa pathways."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        {result ? (
          /* ================================================================
             RESULT VIEW
          ================================================================= */
          <div className="space-y-6" data-testid="eligibility-result">
            <Card className="border-emerald-200 bg-emerald-50/60">
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-emerald-950 sm:text-base">
                      {lang === "bn"
                        ? "প্রাথমিক মূল্যায়ন সম্পন্ন হয়েছে!"
                        : "Primary Assessment Complete"}
                    </p>
                    <p className="text-xs text-emerald-900 sm:text-sm">
                      {lang === "bn" ? "রেফারেন্স আইডি:" : "Reference / Lead ID:"}{" "}
                      <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-navy-900">
                        {result.leadId}
                      </code>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Primary Disclaimer */}
            <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
              <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
              <p>
                This is a primary assessment only, not immigration advice and not a
                guarantee. Final decision is made by the Australian Government.
                Rules and points can change.
              </p>
            </div>

            {/* Skilled Points Summary & Breakdown Table */}
            {showSkilledBreakdown ? (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-xl">
                      {lang === "bn"
                        ? "আনুমানিক স্কিলড পয়েন্ট ব্রেকডাউন"
                        : "Estimated Skilled Points Breakdown"}
                    </CardTitle>
                    <Badge variant="demo">ESTIMATE ONLY</Badge>
                  </div>
                  <CardDescription>
                    {lang === "bn"
                      ? result.points.interpretationBn
                      : result.points.interpretation}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Top score cards */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-navy-900 bg-navy-950 p-4 text-white">
                      <p className="text-xs font-medium uppercase tracking-wider text-gold-400">
                        {lang === "bn" ? "বেস স্কোর (১৮৯)" : "Base Score (189)"}
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold">
                        {result.points.baseScore}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-300">
                        {result.points.meetsThreshold
                          ? "Meets 65-pt EOI minimum"
                          : "Below 65-pt EOI minimum"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-border-subtle bg-ivory-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                        {lang === "bn"
                          ? "১৯০ নমিনেশনসহ (+৫)"
                          : "With 190 Nomination (+5)"}
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-navy-900">
                        {result.points.with190Score}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-600">
                        Shown separately from base score
                      </p>
                    </div>

                    <div className="rounded-lg border border-border-subtle bg-ivory-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                        {lang === "bn"
                          ? "৪৯১ রিজিওনালসহ (+১৫)"
                          : "With 491 Nomination (+15)"}
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-navy-900">
                        {result.points.with491Score}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-600">
                        Shown separately from base score
                      </p>
                    </div>
                  </div>

                  {/* Breakdown table */}
                  <div className="overflow-x-auto rounded-md border border-border-subtle">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-ivory-100 text-navy-900">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">
                            {lang === "bn" ? "মানদণ্ড" : "Factor"}
                          </th>
                          <th className="px-3.5 py-2.5 font-semibold">
                            {lang === "bn" ? "বিবরণ" : "Selection"}
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">
                            {lang === "bn" ? "পয়েন্ট" : "Points"}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle bg-white">
                        {result.points.breakdown.map((row) => (
                          <tr key={row.key}>
                            <td className="px-3.5 py-2.5 font-medium text-navy-900">
                              {lang === "bn" ? row.labelBn : row.label}
                            </td>
                            <td className="px-3.5 py-2.5 text-ink-600">
                              {row.detail}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-semibold text-navy-900">
                              {row.points}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-ivory-50 font-semibold">
                          <td className="px-3.5 py-2.5 text-navy-900" colSpan={2}>
                            {lang === "bn"
                              ? "মোট আনুমানিক বেস স্কোর"
                              : "Total Estimated Base Score"}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-navy-900">
                            {result.points.baseScore}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Honest improvement guidance */}
                  {!result.points.meetsThreshold &&
                  result.points.improvementTips.length > 0 ? (
                    <div className="rounded-md border border-border-subtle bg-ivory-50 p-4">
                      <h3 className="text-sm font-semibold text-navy-900">
                        {lang === "bn"
                          ? "স্কোর বাড়ানোর সম্ভাব্য উপায়"
                          : "How You Could Strengthen Your Score"}
                      </h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-700 sm:text-sm">
                        {(lang === "bn"
                          ? result.points.improvementTipsBn
                          : result.points.improvementTips
                        ).map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            {/* Recommended Visas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn"
                    ? "প্রাথমিক সুপারিশকৃত ভিসা ক্যাটাগরি"
                    : "Recommended Visa Pathways to Explore"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.recommendedVisas.map((rec) => (
                  <div
                    key={rec.slug}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-border-subtle bg-ivory-50 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <Badge variant="navy">{rec.subclass}</Badge>
                      <h3 className="mt-1.5 font-serif text-lg font-semibold text-navy-900">
                        {lang === "bn" ? rec.titleBn : rec.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
                        {lang === "bn" ? rec.reasonBn : rec.reason}
                      </p>
                    </div>
                    <Link
                      href={`/visas/${rec.slug}`}
                      className={buttonClasses({
                        variant: "secondary",
                        size: "sm",
                        className: "w-full shrink-0 sm:w-auto",
                      })}
                    >
                      {lang === "bn" ? "বিস্তারিত দেখুন" : "View Visa Details"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Next Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/book-consultation"
                className={buttonClasses({
                  variant: "gold",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {lang === "bn" ? "ফ্রি পরামর্শ বুক করুন" : "Book Free Consultation"}
              </Link>
              <Button
                variant="secondary"
                size="lg"
                onClick={resetWizard}
                className="w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {lang === "bn" ? "নতুন করে যাচাই করুন" : "Start Another Check"}
              </Button>
            </div>
          </div>
        ) : (
          /* ================================================================
             3-STEP WIZARD FORM
          ================================================================= */
          <Card>
            <CardHeader className="border-b border-border-subtle pb-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gold-600">
                <span>
                  {lang === "bn"
                    ? `ধাপ ${step} / ৩`
                    : `Step ${step} of 3`}
                </span>
                <span>{progressPercent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ivory-100">
                <div
                  className="h-full rounded-full bg-navy-900 transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <CardTitle className="mt-4 text-xl">
                {step === 1
                  ? lang === "bn"
                    ? "ধাপ ১: কোন ভিসায় আপনি আগ্রহী?"
                    : "Step A: Which Visa Are You Interested In?"
                  : step === 2
                    ? lang === "bn"
                      ? "ধাপ ২: আপনার প্রোফাইল ও অভিজ্ঞতা"
                      : "Step B: Your Profile & Points Details"
                    : lang === "bn"
                      ? "ধাপ ৩: আপনার যোগাযোগের তথ্য"
                      : "Step C: Your Contact Details"}
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-6">
              {error ? (
                <div
                  role="alert"
                  className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {error}
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* STEP 1 */}
                {step === 1 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {VISA_OPTIONS.map((opt) => {
                      const selected = form.visaInterest === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => updateField("visaInterest", opt.key)}
                          className={[
                            "rounded-lg border p-4 text-left transition-colors cursor-pointer",
                            selected
                              ? "border-navy-900 bg-navy-900 text-white"
                              : "border-border-subtle bg-white text-navy-900 hover:border-gold-500",
                          ].join(" ")}
                        >
                          <p className="text-sm font-semibold">
                            {lang === "bn" ? opt.titleBn : opt.titleEn}
                          </p>
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              selected ? "text-slate-200" : "text-ink-600"
                            }`}
                          >
                            {lang === "bn" ? opt.descBn : opt.descEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {/* STEP 2 */}
                {step === 2 ? (
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={lang === "bn" ? "বয়স (বছর) *" : "Age (Years) *"}
                        type="number"
                        min={16}
                        max={80}
                        required
                        value={form.age}
                        onChange={(e) => updateField("age", e.target.value)}
                      />

                      <div className="space-y-1.5">
                        <label
                          htmlFor="maritalStatus"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn" ? "বৈবাহিক অবস্থা *" : "Marital Status *"}
                        </label>
                        <select
                          id="maritalStatus"
                          value={form.maritalStatus}
                          onChange={(e) =>
                            updateField(
                              "maritalStatus",
                              e.target.value as MaritalStatusKey
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="SINGLE">
                            {lang === "bn" ? "অবিবাহিত (Single)" : "Single"}
                          </option>
                          <option value="MARRIED_OR_DE_FACTO">
                            {lang === "bn"
                              ? "বিবাহিত / ডি-ফ্যাক্টো পার্টনার"
                              : "Married / De Facto Partner"}
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="education"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn"
                            ? "সর্বোচ্চ শিক্ষাগত যোগ্যতা *"
                            : "Highest Education *"}
                        </label>
                        <select
                          id="education"
                          value={form.education}
                          onChange={(e) =>
                            updateField(
                              "education",
                              e.target.value as EducationLevelKey
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="DOCTORATE">Doctorate / PhD (20 pts)</option>
                          <option value="BACHELOR_OR_MASTER">
                            Bachelor or Master Degree (15 pts)
                          </option>
                          <option value="DIPLOMA_OR_TRADE">
                            Diploma or Trade Qualification (10 pts)
                          </option>
                          <option value="BELOW">High School / Below Diploma (0 pts)</option>
                        </select>
                      </div>

                      <Input
                        label={
                          lang === "bn"
                            ? "পেশা / ক্ষেত্র (ঐচ্ছিক)"
                            : "Occupation Field (Optional)"
                        }
                        placeholder="e.g. Software Engineer, Nursing, Accounting"
                        value={form.occupationField}
                        onChange={(e) =>
                          updateField("occupationField", e.target.value)
                        }
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="englishTestType"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn" ? "ইংরেজি পরীক্ষা" : "English Test"}
                        </label>
                        <select
                          id="englishTestType"
                          value={form.englishTestType}
                          onChange={(e) =>
                            updateField(
                              "englishTestType",
                              e.target.value as EnglishTestTypeKey
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="IELTS">IELTS</option>
                          <option value="PTE">PTE Academic</option>
                          <option value="NONE">
                            {lang === "bn" ? "এখনো পরীক্ষা দিইনি" : "No test taken yet"}
                          </option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="englishBand"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn" ? "ইংরেজি স্কোর ব্যান্ড" : "English Score Band"}
                        </label>
                        <select
                          id="englishBand"
                          disabled={form.englishTestType === "NONE"}
                          value={
                            form.englishTestType === "NONE"
                              ? "NONE"
                              : form.englishBand
                          }
                          onChange={(e) =>
                            updateField(
                              "englishBand",
                              e.target.value as EnglishBandKey
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 disabled:bg-ivory-100 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="SUPERIOR">
                            Superior (IELTS 8 / PTE 79) — 20 pts
                          </option>
                          <option value="PROFICIENT">
                            Proficient (IELTS 7 / PTE 65) — 10 pts
                          </option>
                          <option value="COMPETENT">
                            Competent (IELTS 6 / PTE 50) — 0 pts
                          </option>
                          <option value="NONE">Below Competent / None — 0 pts</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={
                          lang === "bn"
                            ? "অস্ট্রেলিয়ার বাইরে দক্ষ অভিজ্ঞতা (বছর)"
                            : "Skilled Experience Outside Australia (Years)"
                        }
                        type="number"
                        min={0}
                        max={50}
                        value={form.overseasExperienceYears}
                        onChange={(e) =>
                          updateField("overseasExperienceYears", e.target.value)
                        }
                      />
                      <Input
                        label={
                          lang === "bn"
                            ? "অস্ট্রেলিয়ায় দক্ষ অভিজ্ঞতা (বছর)"
                            : "Skilled Experience Inside Australia (Years)"
                        }
                        type="number"
                        min={0}
                        max={50}
                        value={form.australianExperienceYears}
                        onChange={(e) =>
                          updateField("australianExperienceYears", e.target.value)
                        }
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="auStudy"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn"
                            ? "অস্ট্রেলিয়ান স্টাডি সম্পন্ন করেছেন?"
                            : "Australian Study Completed?"}
                        </label>
                        <select
                          id="auStudy"
                          value={form.australianStudyCompleted ? "YES" : "NO"}
                          onChange={(e) =>
                            updateField(
                              "australianStudyCompleted",
                              e.target.value === "YES"
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="NO">No (0 pts)</option>
                          <option value="YES">
                            Yes — 2+ years CRICOS study in Australia (+5 pts)
                          </option>
                        </select>
                      </div>

                      {form.maritalStatus === "MARRIED_OR_DE_FACTO" ? (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="partnerPoints"
                            className="block text-sm font-medium text-navy-900"
                          >
                            {lang === "bn"
                              ? "জীবনসঙ্গীর দক্ষতা ও ইংরেজি"
                              : "Partner Skills & English"}
                          </label>
                          <select
                            id="partnerPoints"
                            value={form.partnerPointsOption}
                            onChange={(e) =>
                              updateField(
                                "partnerPointsOption",
                                e.target.value as PartnerPointsKey
                              )
                            }
                            className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                          >
                            <option value="SINGLE_OR_AU_PARTNER">
                              Partner is Australian Citizen / PR (10 pts)
                            </option>
                            <option value="PARTNER_SKILLS_AND_ENGLISH">
                              Competent English + Skills Assessment (10 pts)
                            </option>
                            <option value="PARTNER_ENGLISH_ONLY">
                              Competent English Only (5 pts)
                            </option>
                            <option value="PARTNER_NONE">None of the above (0 pts)</option>
                          </select>
                        </div>
                      ) : null}
                    </div>

                    {showSkilledBreakdown ? (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stateNomination"
                          className="block text-sm font-medium text-navy-900"
                        >
                          {lang === "bn"
                            ? "স্টেট / রিজিওনাল নমিনেশন আগ্রহ"
                            : "State / Regional Nomination Interest"}
                        </label>
                        <select
                          id="stateNomination"
                          value={form.stateNominationInterest}
                          onChange={(e) =>
                            updateField(
                              "stateNominationInterest",
                              e.target.value as StateNominationInterestKey
                            )
                          }
                          className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                        >
                          <option value="BOTH">
                            Open to both State (190: +5) &amp; Regional (491: +15)
                          </option>
                          <option value="STATE_190">State Nominated 190 (+5 pts)</option>
                          <option value="REGIONAL_491">Regional 491 (+15 pts)</option>
                          <option value="NONE">Independent 189 only</option>
                        </select>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* STEP 3 */}
                {step === 3 ? (
                  <div className="space-y-4">
                    {/* Honeypot */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="elig-companyWebsite">Company Website</label>
                      <input
                        id="elig-companyWebsite"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.companyWebsite}
                        onChange={(e) =>
                          updateField("companyWebsite", e.target.value)
                        }
                      />
                    </div>

                    <Input
                      label={lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                      required
                      placeholder="e.g. Mahmudul Hasan"
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={
                          lang === "bn"
                            ? "মোবাইল নম্বর (বাংলাদেশ) *"
                            : "Mobile Number (Bangladesh) *"
                        }
                        type="tel"
                        required
                        placeholder="01712345678 or +8801712345678"
                        helperText={
                          lang === "bn"
                            ? "বাংলাদেশ ফরম্যাট: 01XXXXXXXXX"
                            : "Bangladesh format: 01XXXXXXXXX or +8801XXXXXXXXX"
                        }
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                      />

                      <Input
                        label={lang === "bn" ? "ইমেইল *" : "Email Address *"}
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="preferredContact"
                        className="block text-sm font-medium text-navy-900"
                      >
                        {lang === "bn"
                          ? "যোগাযোগের পছন্দের মাধ্যম *"
                          : "Preferred Contact Method *"}
                      </label>
                      <select
                        id="preferredContact"
                        value={form.preferredContact}
                        onChange={(e) =>
                          updateField(
                            "preferredContact",
                            e.target.value as "PHONE" | "WHATSAPP" | "EMAIL"
                          )
                        }
                        className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                      >
                        <option value="WHATSAPP">WhatsApp</option>
                        <option value="PHONE">Phone Call</option>
                        <option value="EMAIL">Email</option>
                      </select>
                    </div>
                  </div>
                ) : null}

                {/* Step Navigation Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {step > 1 ? (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={handleBack}
                      className="w-full sm:w-auto"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      {lang === "bn" ? "পূর্ববর্তী ধাপ" : "Back"}
                    </Button>
                  ) : (
                    <span className="hidden sm:block" />
                  )}

                  {step < 3 ? (
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleNext}
                      className="w-full sm:w-auto"
                    >
                      {lang === "bn" ? "পরবর্তী ধাপ" : "Next Step"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="gold"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto"
                    >
                      {isSubmitting
                        ? lang === "bn"
                          ? "হিসাব করা হচ্ছে..."
                          : "Calculating..."
                        : lang === "bn"
                          ? "ফলাফল দেখুন"
                          : "Get My Assessment"}
                      {!isSubmitting ? (
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      ) : null}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
