"use client";

import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  formatApplicationStatus,
  type ApplicationFormData,
} from "@/lib/application-schema";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  ApplicationDocumentsSection,
  type UploadedDocumentItem,
} from "@/components/dashboard/ApplicationDocumentsSection";
import {
  ApplicationPaymentsSection,
  type AppPaymentItem,
} from "@/components/dashboard/ApplicationPaymentsSection";

interface ApplicationDetailViewProps {
  application: {
    id: string;
    referenceCode: string;
    applicationCode: string | null;
    status: string;
    submittedAt: string | null;
    createdAt: string;
    formData: Partial<ApplicationFormData>;
    visaType: {
      slug: string;
      subclass: string;
      title: string;
      titleBn: string | null;
      documentRequirements: {
        id: string;
        name: string;
        description: string | null;
        isMandatory: boolean;
      }[];
    };
    statusHistory: {
      id: string;
      fromStatus: string | null;
      toStatus: string;
      note: string | null;
      createdAt: string;
    }[];
    documents: UploadedDocumentItem[];
    totalPayable: number;
    paymentNote: string | null;
    payments: AppPaymentItem[];
  };
}

function SummaryRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
      <span className="text-xs font-medium text-ink-600">{label}</span>
      <span className="text-sm font-medium text-navy-900 sm:text-right break-words">
        {value && value.trim() !== "" ? value : "—"}
      </span>
    </div>
  );
}

export function ApplicationDetailClient({
  application,
}: ApplicationDetailViewProps) {
  const { lang } = useLanguage();
  const st = formatApplicationStatus(application.status);
  const code = application.applicationCode || application.referenceCode;
  const f = application.formData;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-gold-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {lang === "bn" ? "ড্যাশবোর্ডে ফিরে যান" : "Back to Dashboard"}
      </Link>

      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-gold-600">
              {code}
            </span>
            <Badge variant={st.variant}>
              {lang === "bn" ? st.labelBn : st.labelEn}
            </Badge>
          </div>
          <CardTitle className="mt-2 text-2xl">
            {lang === "bn" && application.visaType.titleBn
              ? application.visaType.titleBn
              : `${application.visaType.title} (${application.visaType.subclass})`}
          </CardTitle>
          <CardDescription>
            {application.submittedAt
              ? `${lang === "bn" ? "জমা দেওয়া হয়েছে:" : "Submitted:"} ${new Date(
                  application.submittedAt
                ).toLocaleString("en-AU")}`
              : `${lang === "bn" ? "তৈরি হয়েছে:" : "Created:"} ${new Date(
                  application.createdAt
                ).toLocaleString("en-AU")}`}
          </CardDescription>
        </CardHeader>
        {application.status === "DRAFT" ? (
          <CardContent className="pt-0">
            <Link
              href={`/apply?draft=${application.id}`}
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              {lang === "bn" ? "খসড়া চালিয়ে যান" : "Continue Editing Draft"}
            </Link>
          </CardContent>
        ) : null}
      </Card>

      {/* Status Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-4 w-4 text-gold-600" aria-hidden="true" />
            {lang === "bn" ? "আবেদনের স্ট্যাটাস টাইমলাইন" : "Status Timeline"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4 border-l-2 border-gold-500/40 pl-4">
            {application.statusHistory.map((item) => {
              const info = formatApplicationStatus(item.toStatus);
              return (
                <li key={item.id} className="relative">
                  <span className="absolute -left-[22px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-navy-900 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={info.variant}>
                      {lang === "bn" ? info.labelBn : info.labelEn}
                    </Badge>
                    <span className="text-xs text-ink-600">
                      {new Date(item.createdAt).toLocaleString("en-AU")}
                    </span>
                  </div>
                  {item.note ? (
                    <p className="mt-1 text-xs leading-relaxed text-ink-700 sm:text-sm">
                      {item.note}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      {/* Read-Only Submitted Answers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {lang === "bn"
              ? "জমা দেওয়া তথ্যের সারসংক্ষেপ (রিড-অনলি)"
              : "Submitted Application Summary (Read-Only)"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Personal Information
            </h3>
            <div className="mt-2 divide-y divide-border-subtle/70">
              <SummaryRow label="Full Name (Passport)" value={f.fullNameAsPassport} />
              <SummaryRow label="Date of Birth" value={f.dateOfBirth} />
              <SummaryRow label="Gender" value={f.gender} />
              <SummaryRow label="Marital Status" value={f.maritalStatus} />
              <SummaryRow label="Nationality" value={f.nationality} />
              <SummaryRow label="NID (Optional)" value={f.nidNumber} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Passport &amp; Contact
            </h3>
            <div className="mt-2 divide-y divide-border-subtle/70">
              <SummaryRow label="Passport Number" value={f.passportNumber} />
              <SummaryRow label="Issue Date" value={f.passportIssueDate} />
              <SummaryRow label="Expiry Date" value={f.passportExpiryDate} />
              <SummaryRow label="Mobile" value={f.mobile} />
              <SummaryRow label="Email" value={f.email} />
              <SummaryRow label="Present Address" value={f.presentAddress} />
              <SummaryRow label="Permanent Address" value={f.permanentAddress} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Education &amp; Work Experience
            </h3>
            <div className="mt-2 divide-y divide-border-subtle/70">
              <SummaryRow label="Highest Education" value={f.highestEducation} />
              <SummaryRow label="Institution" value={f.institutionName} />
              <SummaryRow label="Passing Year" value={f.passingYear} />
              <SummaryRow label="Result / CGPA" value={f.resultCgpa} />
              <SummaryRow
                label="Work Experience"
                value={
                  f.hasWorkExperience
                    ? `${f.occupation || ""} at ${f.employerName || ""} (${f.experienceYears || "0"} yrs, ${f.workCountry || ""})`
                    : "No prior work experience"
                }
              />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              English, Refusal History &amp; Travel
            </h3>
            <div className="mt-2 divide-y divide-border-subtle/70">
              <SummaryRow
                label="English Test"
                value={
                  f.englishTestType && f.englishTestType !== "NONE"
                    ? `${f.englishTestType} — Score: ${f.englishOverallScore || "—"} (${f.englishTestDate || "—"})`
                    : "None"
                }
              />
              <SummaryRow
                label="Previous Visa Refusal"
                value={
                  f.hasVisaRefusal
                    ? `Yes — ${f.visaRefusalDetails || ""}`
                    : "No"
                }
              />
              <SummaryRow label="Dependents Count" value={f.dependentsCount} />
              <SummaryRow
                label="Previous Travel Countries"
                value={f.previousTravelCountries}
              />
              <SummaryRow label="Additional Note" value={f.additionalNote} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Private Document Upload Section */}
      <ApplicationDocumentsSection
        applicationId={application.id}
        applicationStatus={application.status}
        requirements={application.visaType.documentRequirements}
        initialDocuments={application.documents}
      />

      {/* Agency Service Charge Payments Section */}
      <ApplicationPaymentsSection
        applicationId={application.id}
        applicationStatus={application.status}
        totalPayable={application.totalPayable}
        paymentNote={application.paymentNote}
        initialPayments={application.payments}
      />
    </div>
  );
}
