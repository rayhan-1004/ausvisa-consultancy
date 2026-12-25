"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Save,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  EMPTY_APPLICATION_FORM,
  type ApplicationFormData,
} from "@/lib/application-schema";
import { isValidBangladeshMobile } from "@/lib/points-calculator";
import { trackApplicationSubmitted } from "@/lib/analytics";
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

export interface ApplyVisaOption {
  id: string;
  slug: string;
  subclass: string;
  title: string;
  titleBn: string | null;
  shortDescription: string;
  shortDescriptionBn: string | null;
}

interface ApplyWizardClientProps {
  visas: ApplyVisaOption[];
  initialDraftId: string | null;
  initialVisaTypeId: string;
  initialStep: number;
  initialFormData: ApplicationFormData;
  initialSavedAt: string | null;
}

const STEP_TITLES = [
  { num: 1, en: "Visa Selection", bn: "ভিসা নির্বাচন" },
  { num: 2, en: "Personal Info", bn: "ব্যক্তিগত তথ্য" },
  { num: 3, en: "Passport & Contact", bn: "পাসপোর্ট ও যোগাযোগ" },
  { num: 4, en: "Education", bn: "শিক্ষাগত যোগ্যতা" },
  { num: 5, en: "Work Experience", bn: "কর্মঅভিজ্ঞতা" },
  { num: 6, en: "English & Refusal History", bn: "ইংরেজি ও পূর্বের ভিসা ইতিহাস" },
  { num: 7, en: "Family & Travel", bn: "পরিবার ও ভ্রমণ" },
  { num: 8, en: "Review & Submit", bn: "পর্যালোচনা ও জমা দিন" },
];

function formatTimeHHMM(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function ApplyWizardClient({
  visas,
  initialDraftId,
  initialVisaTypeId,
  initialStep,
  initialFormData,
  initialSavedAt,
}: ApplyWizardClientProps) {
  const { lang } = useLanguage();
  const [draftId, setDraftId] = React.useState<string | null>(initialDraftId);
  const [visaTypeId, setVisaTypeId] = React.useState<string>(initialVisaTypeId);
  const [step, setStep] = React.useState<number>(initialStep);
  const [form, setForm] = React.useState<ApplicationFormData>({
    ...EMPTY_APPLICATION_FORM,
    ...initialFormData,
  });
  const [savedLabel, setSavedLabel] = React.useState<string | null>(
    initialSavedAt ? formatTimeHHMM(new Date(initialSavedAt)) : null
  );
  const [saving, setSaving] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = React.useState<{
    id: string;
    applicationCode: string;
  } | null>(null);

  const selectedVisa = visas.find((v) => v.id === visaTypeId) ?? null;

  function updateField<K extends keyof ApplicationFormData>(
    key: K,
    value: ApplicationFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (!visaTypeId) {
        return lang === "bn"
          ? "অনুগ্রহ করে একটি ভিসা ক্যাটাগরি নির্বাচন করুন।"
          : "Please select a visa type to continue.";
      }
      return null;
    }

    if (current === 2) {
      if (form.fullNameAsPassport.trim().length < 2)
        return "Full name as in passport is required.";
      if (!form.dateOfBirth) return "Date of birth is required.";
      if (!form.gender) return "Please select your gender.";
      if (!form.maritalStatus) return "Please select your marital status.";
      if (form.nationality.trim().length < 2) return "Nationality is required.";
      return null;
    }

    if (current === 3) {
      if (form.passportNumber.trim().length < 5)
        return "Please enter a valid passport number.";
      if (!form.passportIssueDate) return "Passport issue date is required.";
      if (!form.passportExpiryDate) return "Passport expiry date is required.";
      if (!isValidBangladeshMobile(form.mobile))
        return "Please enter a valid Bangladesh mobile number (e.g. 01712345678).";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        return "Please enter a valid email address.";
      if (form.presentAddress.trim().length < 5)
        return "Present address is required.";
      if (form.permanentAddress.trim().length < 5)
        return "Permanent address is required.";
      return null;
    }

    if (current === 4) {
      if (form.highestEducation.trim().length < 2)
        return "Highest education level is required.";
      if (form.institutionName.trim().length < 2)
        return "Institution name is required.";
      if (!/^(19|20)\d{2}$/.test(form.passingYear.trim()))
        return "Please enter a valid 4-digit passing year (e.g. 2022).";
      if (form.resultCgpa.trim().length < 1)
        return "Result / CGPA is required.";
      return null;
    }

    if (current === 5) {
      if (form.hasWorkExperience) {
        if (form.occupation.trim().length < 2) return "Occupation is required.";
        if (form.employerName.trim().length < 2)
          return "Employer name is required.";
        if (!form.experienceYears.trim())
          return "Years of experience is required.";
        if (form.workCountry.trim().length < 2)
          return "Work country is required.";
      }
      return null;
    }

    if (current === 6) {
      if (form.englishTestType !== "NONE") {
        if (!form.englishOverallScore.trim())
          return "Overall English test score is required.";
        if (!form.englishTestDate.trim())
          return "English test date is required.";
      }
      if (form.hasVisaRefusal && form.visaRefusalDetails.trim().length < 5) {
        return "Please provide brief details about previous visa refusal(s).";
      }
      return null;
    }

    if (current === 7) {
      if (!/^\d+$/.test(form.dependentsCount.trim())) {
        return "Please enter a valid number of dependents (0 or more).";
      }
      return null;
    }

    if (current === 8) {
      if (!form.declarationAccepted) {
        return "Please confirm the declaration checkbox before submitting.";
      }
    }

    return null;
  }

  async function persistDraft(targetStep: number): Promise<string | null> {
    if (!visaTypeId) {
      setError("Please select a visa type before saving a draft.");
      return null;
    }

    setSaving(true);
    try {
      if (!draftId) {
        const res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visaTypeId,
            currentStep: targetStep,
            formData: form,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to create draft.");
          return null;
        }
        const newId = data.application.id as string;
        setDraftId(newId);
        setSavedLabel(formatTimeHHMM(new Date()));
        // Update URL query param silently so reload resumes this draft
        window.history.replaceState(null, "", `/apply?draft=${newId}`);
        return newId;
      } else {
        const res = await fetch(`/api/applications/${draftId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visaTypeId,
            currentStep: targetStep,
            formData: form,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to save draft.");
          return null;
        }
        setSavedLabel(formatTimeHHMM(new Date()));
        return draftId;
      }
    } catch {
      setError("Network error while saving draft.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const nextStep = Math.min(8, step + 1);
    const savedId = await persistDraft(nextStep);
    if (savedId) {
      setStep(nextStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleSaveDraftButton() {
    setError(null);
    await persistDraft(step);
  }

  function handleBack() {
    setError(null);
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmitApplication() {
    const err = validateStep(8);
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      let activeId = draftId;
      if (!activeId) {
        activeId = await persistDraft(8);
        if (!activeId) {
          setSubmitting(false);
          return;
        }
      }

      const res = await fetch(`/api/applications/${activeId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formData: form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
        setSubmitting(false);
        return;
      }

      trackApplicationSubmitted(selectedVisa?.slug || "unknown");
      setSubmittedResult({
        id: data.application.id,
        applicationCode: data.application.applicationCode,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network error while submitting your application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10 pb-24 sm:px-6 lg:px-8">
        <Card className="border-emerald-200" data-testid="application-submitted">
          <CardHeader className="border-b border-border-subtle bg-emerald-50/70">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <Badge variant="gold">
                  {lang === "bn" ? "আবেদন জমা হয়েছে" : "Application Submitted"}
                </Badge>
                <CardTitle className="mt-2 text-2xl">
                  {lang === "bn"
                    ? "আপনার ভিসা আবেদন সফলভাবে গৃহীত হয়েছে"
                    : "Your Online Application Has Been Submitted"}
                </CardTitle>
                <CardDescription className="mt-1 text-emerald-950">
                  {lang === "bn"
                    ? "নিচের অ্যাপ্লিকেশন কোডটি সংরক্ষণ করুন।"
                    : "Save your application code for future reference."}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="rounded-lg border border-border-subtle bg-ivory-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                {lang === "bn" ? "অ্যাপ্লিকেশন কোড" : "Application Code"}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-navy-900">
                {submittedResult.applicationCode}
              </p>
            </div>

            <div className="rounded-lg border border-border-subtle p-4 text-sm leading-relaxed text-ink-700">
              <p className="font-semibold text-navy-900">
                {lang === "bn" ? "পরবর্তী ধাপ:" : "What Happens Next:"}
              </p>
              <p className="mt-1.5">
                Our consultant will review and contact you; document upload opens
                in the next step of your application. Final visa decisions are
                made solely by the Australian Department of Home Affairs.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/dashboard/applications/${submittedResult.id}`}
                className={buttonClasses({ variant: "primary", size: "lg" })}
              >
                {lang === "bn" ? "আবেদনের বিস্তারিত দেখুন" : "View Application Details"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard"
                className={buttonClasses({ variant: "secondary", size: "lg" })}
              >
                {lang === "bn" ? "ড্যাশবোর্ডে যান" : "Go to Dashboard"}
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  const progressPercent = Math.round((step / 8) * 100);
  const currentMeta = STEP_TITLES[step - 1];

  return (
    <div className="w-full overflow-x-clip">
      {/* Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="gold">
              {lang === "bn" ? "অনলাইন ভিসা আবেদন" : "Online Visa Application"}
            </Badge>
            {savedLabel ? (
              <span className="text-xs font-medium text-emerald-300">
                {lang === "bn"
                  ? `খসড়া সংরক্ষিত হয়েছে ${savedLabel}`
                  : `Draft saved at ${savedLabel}`}
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            {lang === "bn"
              ? `ধাপ ${step} / ৮: ${currentMeta.bn}`
              : `Step ${step} of 8: ${currentMeta.en}`}
          </h1>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-navy-800">
            <div
              className="h-full rounded-full bg-gold-400 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
            {lang === "bn"
              ? "আমরা কখনোই আপনার ImmiAccount পাসওয়ার্ড চাই না।"
              : "For your security, we never ask for or store your ImmiAccount password."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8 pb-24 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-6 space-y-6">
            {error ? (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            ) : null}

            {/* STEP 1: VISA SELECTION */}
            {step === 1 ? (
              <div className="space-y-4">
                <p className="text-sm text-ink-600">
                  {lang === "bn"
                    ? "আপনি যে অস্ট্রেলিয়ান ভিসার জন্য আবেদন করতে চান তা নির্বাচন করুন:"
                    : "Select the Australian visa pathway you are applying for:"}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {visas.map((v) => {
                    const selected = visaTypeId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVisaTypeId(v.id);
                          setError(null);
                        }}
                        className={[
                          "rounded-lg border p-4 text-left transition-colors cursor-pointer",
                          selected
                            ? "border-navy-900 bg-navy-900 text-white"
                            : "border-border-subtle bg-white text-navy-900 hover:border-gold-500",
                        ].join(" ")}
                      >
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider ${
                            selected ? "text-gold-400" : "text-gold-600"
                          }`}
                        >
                          {v.subclass}
                        </span>
                        <p className="mt-1 font-serif text-base font-semibold">
                          {lang === "bn" && v.titleBn ? v.titleBn : v.title}
                        </p>
                        <p
                          className={`mt-1 line-clamp-2 text-xs ${
                            selected ? "text-slate-200" : "text-ink-600"
                          }`}
                        >
                          {lang === "bn" && v.shortDescriptionBn
                            ? v.shortDescriptionBn
                            : v.shortDescription}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* STEP 2: PERSONAL INFO */}
            {step === 2 ? (
              <div className="space-y-4">
                <Input
                  label="Full Name (as in Passport) *"
                  required
                  placeholder="e.g. MAHMUDUL HASAN"
                  value={form.fullNameAsPassport}
                  onChange={(e) =>
                    updateField("fullNameAsPassport", e.target.value)
                  }
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Date of Birth *"
                    type="date"
                    required
                    value={form.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  />
                  <div className="space-y-1.5">
                    <label
                      htmlFor="apply-gender"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Gender *
                    </label>
                    <select
                      id="apply-gender"
                      value={form.gender}
                      onChange={(e) =>
                        updateField(
                          "gender",
                          e.target.value as ApplicationFormData["gender"]
                        )
                      }
                      className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                    >
                      <option value="">Select gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="apply-marital"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Marital Status *
                    </label>
                    <select
                      id="apply-marital"
                      value={form.maritalStatus}
                      onChange={(e) =>
                        updateField(
                          "maritalStatus",
                          e.target.value as ApplicationFormData["maritalStatus"]
                        )
                      }
                      className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                    >
                      <option value="">Select status</option>
                      <option value="SINGLE">Single</option>
                      <option value="MARRIED">Married</option>
                      <option value="DE_FACTO">De Facto Partner</option>
                      <option value="DIVORCED">Divorced</option>
                      <option value="WIDOWED">Widowed</option>
                    </select>
                  </div>
                  <Input
                    label="Nationality *"
                    required
                    value={form.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                  />
                </div>

                <Input
                  label="National ID / NID Number (Optional)"
                  placeholder="Optional"
                  value={form.nidNumber}
                  onChange={(e) => updateField("nidNumber", e.target.value)}
                />
              </div>
            ) : null}

            {/* STEP 3: PASSPORT & CONTACT */}
            {step === 3 ? (
              <div className="space-y-4">
                <Input
                  label="Passport Number *"
                  required
                  placeholder="e.g. A12345678"
                  value={form.passportNumber}
                  onChange={(e) => updateField("passportNumber", e.target.value)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Passport Issue Date *"
                    type="date"
                    required
                    value={form.passportIssueDate}
                    onChange={(e) =>
                      updateField("passportIssueDate", e.target.value)
                    }
                  />
                  <Input
                    label="Passport Expiry Date *"
                    type="date"
                    required
                    value={form.passportExpiryDate}
                    onChange={(e) =>
                      updateField("passportExpiryDate", e.target.value)
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Mobile Number (Bangladesh) *"
                    type="tel"
                    required
                    placeholder="01712345678 or +8801712345678"
                    value={form.mobile}
                    onChange={(e) => updateField("mobile", e.target.value)}
                  />
                  <Input
                    label="Email Address *"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                </div>
                <Input
                  label="Present Address *"
                  required
                  placeholder="House, Road, Area, City"
                  value={form.presentAddress}
                  onChange={(e) => updateField("presentAddress", e.target.value)}
                />
                <Input
                  label="Permanent Address *"
                  required
                  placeholder="Permanent residential address"
                  value={form.permanentAddress}
                  onChange={(e) =>
                    updateField("permanentAddress", e.target.value)
                  }
                />
              </div>
            ) : null}

            {/* STEP 4: EDUCATION */}
            {step === 4 ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Highest Education Level *"
                    required
                    placeholder="e.g. Bachelor of Science, Master of Business"
                    value={form.highestEducation}
                    onChange={(e) =>
                      updateField("highestEducation", e.target.value)
                    }
                  />
                  <Input
                    label="Institution / University Name *"
                    required
                    placeholder="e.g. University of Dhaka"
                    value={form.institutionName}
                    onChange={(e) =>
                      updateField("institutionName", e.target.value)
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Passing Year *"
                    required
                    placeholder="e.g. 2022"
                    value={form.passingYear}
                    onChange={(e) => updateField("passingYear", e.target.value)}
                  />
                  <Input
                    label="Result / CGPA *"
                    required
                    placeholder="e.g. 3.75 / 4.00 or GPA 5.00"
                    value={form.resultCgpa}
                    onChange={(e) => updateField("resultCgpa", e.target.value)}
                  />
                </div>
              </div>
            ) : null}

            {/* STEP 5: WORK EXPERIENCE */}
            {step === 5 ? (
              <div className="space-y-4">
                <label className="flex items-center gap-2.5 rounded-md border border-border-subtle bg-ivory-50 p-3.5 text-sm font-medium text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!form.hasWorkExperience}
                    onChange={(e) =>
                      updateField("hasWorkExperience", !e.target.checked)
                    }
                    className="h-4 w-4 rounded border-border-subtle"
                  />
                  <span>
                    {lang === "bn"
                      ? "আমার কোনো পূর্বের কর্মঅভিজ্ঞতা নেই"
                      : "I have no prior work experience"}
                  </span>
                </label>

                {form.hasWorkExperience ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Occupation / Job Title *"
                      placeholder="e.g. Software Engineer"
                      value={form.occupation}
                      onChange={(e) => updateField("occupation", e.target.value)}
                    />
                    <Input
                      label="Employer Name *"
                      placeholder="Company or organization"
                      value={form.employerName}
                      onChange={(e) =>
                        updateField("employerName", e.target.value)
                      }
                    />
                    <Input
                      label="Years of Experience *"
                      type="number"
                      min={0}
                      max={50}
                      value={form.experienceYears}
                      onChange={(e) =>
                        updateField("experienceYears", e.target.value)
                      }
                    />
                    <Input
                      label="Country of Employment *"
                      placeholder="e.g. Bangladesh"
                      value={form.workCountry}
                      onChange={(e) => updateField("workCountry", e.target.value)}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* STEP 6: ENGLISH & REFUSAL HISTORY */}
            {step === 6 ? (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="apply-english"
                    className="block text-sm font-medium text-navy-900"
                  >
                    English Language Test
                  </label>
                  <select
                    id="apply-english"
                    value={form.englishTestType}
                    onChange={(e) =>
                      updateField(
                        "englishTestType",
                        e.target.value as ApplicationFormData["englishTestType"]
                      )
                    }
                    className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                  >
                    <option value="NONE">None / Not taken yet</option>
                    <option value="IELTS">IELTS</option>
                    <option value="PTE">PTE Academic</option>
                  </select>
                </div>

                {form.englishTestType !== "NONE" ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Overall Score *"
                      placeholder="e.g. 7.0 or 65"
                      value={form.englishOverallScore}
                      onChange={(e) =>
                        updateField("englishOverallScore", e.target.value)
                      }
                    />
                    <Input
                      label="Test Date *"
                      type="date"
                      value={form.englishTestDate}
                      onChange={(e) =>
                        updateField("englishTestDate", e.target.value)
                      }
                    />
                  </div>
                ) : null}

                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <p className="text-sm font-medium text-navy-900">
                    Have you ever had a visa refused or cancelled for Australia
                    or any other country?
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => updateField("hasVisaRefusal", false)}
                      className={[
                        "rounded-md border px-4 py-2 text-sm font-medium cursor-pointer",
                        !form.hasVisaRefusal
                          ? "border-navy-900 bg-navy-900 text-white"
                          : "border-border-subtle bg-white text-navy-900",
                      ].join(" ")}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField("hasVisaRefusal", true)}
                      className={[
                        "rounded-md border px-4 py-2 text-sm font-medium cursor-pointer",
                        form.hasVisaRefusal
                          ? "border-navy-900 bg-navy-900 text-white"
                          : "border-border-subtle bg-white text-navy-900",
                      ].join(" ")}
                    >
                      Yes
                    </button>
                  </div>

                  {form.hasVisaRefusal ? (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="refusal-details"
                        className="block text-sm font-medium text-navy-900"
                      >
                        Refusal Details (Country, Year, Reason) *
                      </label>
                      <textarea
                        id="refusal-details"
                        rows={3}
                        value={form.visaRefusalDetails}
                        onChange={(e) =>
                          updateField("visaRefusalDetails", e.target.value)
                        }
                        className="block w-full rounded-md border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* STEP 7: FAMILY & TRAVEL */}
            {step === 7 ? (
              <div className="space-y-4">
                <Input
                  label="Number of Accompanying Spouse / Dependents *"
                  type="number"
                  min={0}
                  max={20}
                  value={form.dependentsCount}
                  onChange={(e) => updateField("dependentsCount", e.target.value)}
                />
                <Input
                  label="Previous International Travel Countries (Optional)"
                  placeholder="e.g. Malaysia, Singapore, UK (or None)"
                  value={form.previousTravelCountries}
                  onChange={(e) =>
                    updateField("previousTravelCountries", e.target.value)
                  }
                />
                <div className="space-y-1.5">
                  <label
                    htmlFor="additional-note"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Additional Note for Your Consultant (Optional)
                  </label>
                  <textarea
                    id="additional-note"
                    rows={4}
                    placeholder="Target intake, preferred Australian city, or questions..."
                    value={form.additionalNote}
                    onChange={(e) =>
                      updateField("additionalNote", e.target.value)
                    }
                    className="block w-full rounded-md border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                  />
                </div>
              </div>
            ) : null}

            {/* STEP 8: REVIEW & SUBMIT */}
            {step === 8 ? (
              <div className="space-y-5">
                {[
                  {
                    targetStep: 1,
                    title: "1. Visa Selection",
                    lines: [
                      selectedVisa
                        ? `${selectedVisa.title} (${selectedVisa.subclass})`
                        : "Not selected",
                    ],
                  },
                  {
                    targetStep: 2,
                    title: "2. Personal Information",
                    lines: [
                      `Name: ${form.fullNameAsPassport}`,
                      `DOB: ${form.dateOfBirth} • Gender: ${form.gender} • Marital: ${form.maritalStatus}`,
                      `Nationality: ${form.nationality}${form.nidNumber ? ` • NID: ${form.nidNumber}` : ""}`,
                    ],
                  },
                  {
                    targetStep: 3,
                    title: "3. Passport & Contact",
                    lines: [
                      `Passport: ${form.passportNumber} (${form.passportIssueDate} to ${form.passportExpiryDate})`,
                      `Mobile: ${form.mobile} • Email: ${form.email}`,
                      `Present: ${form.presentAddress}`,
                      `Permanent: ${form.permanentAddress}`,
                    ],
                  },
                  {
                    targetStep: 4,
                    title: "4. Education",
                    lines: [
                      `${form.highestEducation} — ${form.institutionName}`,
                      `Year: ${form.passingYear} • Result: ${form.resultCgpa}`,
                    ],
                  },
                  {
                    targetStep: 5,
                    title: "5. Work Experience",
                    lines: [
                      form.hasWorkExperience
                        ? `${form.occupation} at ${form.employerName} (${form.experienceYears} yrs, ${form.workCountry})`
                        : "No prior work experience",
                    ],
                  },
                  {
                    targetStep: 6,
                    title: "6. English & Refusal History",
                    lines: [
                      form.englishTestType !== "NONE"
                        ? `${form.englishTestType}: ${form.englishOverallScore} (${form.englishTestDate})`
                        : "English Test: None",
                      form.hasVisaRefusal
                        ? `Previous Refusal: Yes — ${form.visaRefusalDetails}`
                        : "Previous Refusal: No",
                    ],
                  },
                  {
                    targetStep: 7,
                    title: "7. Family & Travel",
                    lines: [
                      `Dependents: ${form.dependentsCount}`,
                      `Previous Travel: ${form.previousTravelCountries || "None"}`,
                      ...(form.additionalNote
                        ? [`Note: ${form.additionalNote}`]
                        : []),
                    ],
                  },
                ].map((block) => (
                  <div
                    key={block.targetStep}
                    className="rounded-lg border border-border-subtle bg-ivory-50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-navy-900">
                        {block.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setStep(block.targetStep)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-navy-900 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                    <div className="mt-2 space-y-1 text-xs leading-relaxed text-ink-700 sm:text-sm">
                      {block.lines.map((line, i) => (
                        <p key={i} className="break-words">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}

                <label className="flex items-start gap-2.5 rounded-lg border border-navy-900/20 bg-white p-4 text-xs leading-relaxed text-navy-900 sm:text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.declarationAccepted}
                    onChange={(e) =>
                      updateField("declarationAccepted", e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-subtle"
                  />
                  <span>
                    I confirm the information provided in this application is true
                    and accurate to the best of my knowledge. I understand this is
                    a private consultancy intake form and final visa decisions are
                    made solely by the Australian Government.
                  </span>
                </label>
              </div>
            ) : null}

            {/* Footer Controls */}
            <div className="flex flex-col gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row">
                {step > 1 ? (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={handleBack}
                    disabled={saving || submitting}
                    className="w-full sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {lang === "bn" ? "পূর্ববর্তী" : "Back"}
                  </Button>
                ) : null}

                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleSaveDraftButton}
                  disabled={saving || submitting || !visaTypeId}
                  className="w-full sm:w-auto"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saving
                    ? lang === "bn"
                      ? "সংরক্ষণ হচ্ছে..."
                      : "Saving..."
                    : lang === "bn"
                      ? "খসড়া সংরক্ষণ"
                      : "Save Draft"}
                </Button>
              </div>

              {step < 8 ? (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleNext}
                  disabled={saving}
                  className="w-full sm:w-auto"
                >
                  {saving
                    ? lang === "bn"
                      ? "সংরক্ষণ হচ্ছে..."
                      : "Saving..."
                    : lang === "bn"
                      ? "পরবর্তী ধাপ"
                      : "Save & Next"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  variant="gold"
                  size="lg"
                  onClick={handleSubmitApplication}
                  disabled={submitting}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting
                    ? lang === "bn"
                      ? "জমা দেওয়া হচ্ছে..."
                      : "Submitting..."
                    : lang === "bn"
                      ? "আবেদন জমা দিন"
                      : "Submit Application"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
