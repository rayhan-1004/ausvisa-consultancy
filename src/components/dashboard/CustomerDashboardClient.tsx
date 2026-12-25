"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Eye,
  FileEdit,
  FilePlus2,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatApplicationStatus } from "@/lib/application-schema";
import { formatSlotLabel } from "@/lib/consultation-slots";
import {
  formatAppointmentStatus,
  formatAppointmentType,
} from "@/lib/status-labels";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export interface DashboardApplicationItem {
  id: string;
  referenceCode: string;
  applicationCode: string | null;
  status: string;
  currentStep: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  documentsUploaded: number;
  documentsRequired: number;
  visaType: {
    slug: string;
    subclass: string;
    title: string;
    titleBn: string | null;
  };
}

export interface DashboardAppointmentItem {
  id: string;
  bookingCode: string | null;
  bookingDate: string | null;
  timeSlot: string | null;
  type: string;
  status: string;
  scheduledAt: string;
  visaTitle: string | null;
}

export function CustomerDashboardClient({
  userName,
  applications: initialApplications,
  appointments,
}: {
  userName: string;
  applications: DashboardApplicationItem[];
  appointments: DashboardAppointmentItem[];
}) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [applications, setApplications] =
    React.useState<DashboardApplicationItem[]>(initialApplications);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const draftCount = applications.filter((a) => a.status === "DRAFT").length;
  const submittedCount = applications.filter((a) => a.status !== "DRAFT").length;
  const upcomingAppointments = appointments.filter(
    (a) => a.status === "SCHEDULED" || a.status === "CONFIRMED"
  );

  async function handleDeleteDraft(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to delete draft.");
        setDeletingId(null);
        return;
      }
      setApplications((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      router.refresh();
    } catch {
      setError("Network error while deleting draft.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-gold-500/30 bg-navy-950 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "ক্লায়েন্ট ড্যাশবোর্ড" : "Applicant Workspace"}
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
            {lang === "bn" ? `স্বাগতম, ${userName}` : `Welcome, ${userName}`}
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            {lang === "bn"
              ? "আপনার খসড়া ও জমা দেওয়া ভিসা আবেদন এবং পরামর্শের সময়সূচি এখানে পরিচালনা করুন।"
              : "Manage your draft and submitted Australian visa applications and upcoming consultations."}
          </p>
        </div>
        <Link
          href="/apply"
          className={buttonClasses({
            variant: "gold",
            size: "md",
            className: "w-full shrink-0 sm:w-auto",
          })}
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          {lang === "bn" ? "নতুন আবেদন শুরু করুন" : "Start New Application"}
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">
            {lang === "bn" ? "মোট আবেদন" : "My Applications"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {applications.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">
            {lang === "bn" ? "খসড়া (Draft)" : "Drafts"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {draftCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">
            {lang === "bn" ? "জমা দেওয়া" : "Submitted"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-gold-600">
            {submittedCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-ink-600">
            {lang === "bn" ? "আসন্ন পরামর্শ" : "Upcoming Consultations"}
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-navy-900">
            {upcomingAppointments.length}
          </p>
        </Card>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      {/* My Applications */}
      <section id="applications">
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl">
                {lang === "bn" ? "আমার ভিসা আবেদনসমূহ" : "My Applications"}
              </CardTitle>
              <CardDescription>
                {lang === "bn"
                  ? "খসড়া আবেদন যেখানে শেষ করেছিলেন সেখান থেকেই পুনরায় শুরু করতে পারবেন।"
                  : "Resume saved drafts anytime or inspect submitted application timelines."}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            {applications.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border-subtle bg-ivory-50 p-8 text-center">
                <p className="text-sm font-medium text-navy-900">
                  {lang === "bn"
                    ? "আপনার এখনো কোনো ভিসা আবেদন নেই।"
                    : "You haven't started any visa applications yet."}
                </p>
                <Link
                  href="/apply"
                  className={buttonClasses({
                    variant: "primary",
                    size: "sm",
                    className: "mt-4",
                  })}
                >
                  {lang === "bn" ? "প্রথম আবেদন শুরু করুন" : "Start Your First Application"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Cards (<md) */}
                <div className="space-y-3 md:hidden">
                  {applications.map((app) => {
                    const st = formatApplicationStatus(app.status);
                    const isDraft = app.status === "DRAFT";
                    const code = app.applicationCode || app.referenceCode;
                    const visaLabel =
                      lang === "bn" && app.visaType.titleBn
                        ? app.visaType.titleBn
                        : `${app.visaType.title} (${app.visaType.subclass})`;

                    return (
                      <div
                        key={app.id}
                        className="rounded-lg border border-border-subtle bg-ivory-50 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-navy-900">
                            {code}
                          </span>
                          <Badge variant={st.variant}>
                            {lang === "bn" ? st.labelBn : st.labelEn}
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold text-navy-900">
                          {visaLabel}
                        </p>
                        <p className="text-xs text-ink-600">
                          {lang === "bn" ? "হালনাগাদ:" : "Updated:"}{" "}
                          {new Date(app.updatedAt).toLocaleDateString("en-AU", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                          {isDraft
                            ? ` • Step ${app.currentStep}/8`
                            : ` • Documents ${app.documentsUploaded}/${app.documentsRequired}`}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {isDraft ? (
                            <>
                              <Link
                                href={`/apply?draft=${app.id}`}
                                className={buttonClasses({
                                  variant: "primary",
                                  size: "sm",
                                })}
                              >
                                <FileEdit className="h-3.5 w-3.5" />
                                {lang === "bn" ? "চালিয়ে যান" : "Continue"}
                              </Link>
                              {confirmDeleteId === app.id ? (
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    disabled={deletingId === app.id}
                                    onClick={() => handleDeleteDraft(app.id)}
                                    className="border-red-300 text-red-700 hover:bg-red-50"
                                  >
                                    {deletingId === app.id
                                      ? "Deleting..."
                                      : "Confirm Delete"}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setConfirmDeleteId(app.id)}
                                  className="text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {lang === "bn" ? "মুছুন" : "Delete"}
                                </Button>
                              )}
                            </>
                          ) : (
                            <Link
                              href={`/dashboard/applications/${app.id}`}
                              className={buttonClasses({
                                variant: "secondary",
                                size: "sm",
                              })}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              {lang === "bn" ? "বিস্তারিত দেখুন" : "View Application"}
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (md+) */}
                <div className="hidden overflow-x-auto rounded-md border border-border-subtle md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ivory-100 text-xs uppercase tracking-wider text-navy-900">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Code</th>
                        <th className="px-4 py-3 font-semibold">Visa Type</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Updated</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle bg-white">
                      {applications.map((app) => {
                        const st = formatApplicationStatus(app.status);
                        const isDraft = app.status === "DRAFT";
                        const code = app.applicationCode || app.referenceCode;
                        return (
                          <tr key={app.id}>
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-900">
                              {code}
                            </td>
                            <td className="px-4 py-3 font-medium text-navy-900">
                              {app.visaType.title}{" "}
                              <span className="text-xs text-ink-600">
                                ({app.visaType.subclass})
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-col items-start gap-1">
                                <Badge variant={st.variant}>
                                  {lang === "bn" ? st.labelBn : st.labelEn}
                                </Badge>
                                {!isDraft ? (
                                  <span className="text-[11px] text-ink-600">
                                    Documents {app.documentsUploaded}/
                                    {app.documentsRequired}
                                  </span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-600">
                              {new Date(app.updatedAt).toLocaleDateString("en-AU", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                {isDraft ? (
                                  <>
                                    <Link
                                      href={`/apply?draft=${app.id}`}
                                      className={buttonClasses({
                                        variant: "primary",
                                        size: "sm",
                                      })}
                                    >
                                      {lang === "bn" ? "চালিয়ে যান" : "Continue"}
                                    </Link>
                                    {confirmDeleteId === app.id ? (
                                      <>
                                        <Button
                                          variant="secondary"
                                          size="sm"
                                          disabled={deletingId === app.id}
                                          onClick={() => handleDeleteDraft(app.id)}
                                          className="border-red-300 text-red-700 hover:bg-red-50"
                                        >
                                          {deletingId === app.id
                                            ? "Deleting..."
                                            : "Confirm"}
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => setConfirmDeleteId(null)}
                                        >
                                          Cancel
                                        </Button>
                                      </>
                                    ) : (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setConfirmDeleteId(app.id)}
                                        className="text-red-700 hover:bg-red-50"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        {lang === "bn" ? "মুছুন" : "Delete"}
                                      </Button>
                                    )}
                                  </>
                                ) : (
                                  <Link
                                    href={`/dashboard/applications/${app.id}`}
                                    className={buttonClasses({
                                      variant: "secondary",
                                      size: "sm",
                                    })}
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    {lang === "bn" ? "দেখুন" : "View"}
                                  </Link>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* My Appointments */}
      <section id="appointments">
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl">
                {lang === "bn" ? "আমার পরামর্শ অ্যাপয়েন্টমেন্ট" : "My Appointments"}
              </CardTitle>
              <CardDescription>
                {lang === "bn"
                  ? "আপনার অ্যাকাউন্ট বা ইমেইলের মাধ্যমে বুক করা পরামর্শের তালিকা।"
                  : "Consultation bookings matched to your account or email address."}
              </CardDescription>
            </div>
            <Link
              href="/book-consultation"
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              <Calendar className="h-3.5 w-3.5" />
              {lang === "bn" ? "নতুন বুকিং" : "Book Consultation"}
            </Link>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-ink-600">
                {lang === "bn"
                  ? "কোনো পরামর্শ বুক করা হয়নি।"
                  : "No consultation appointments found for your account yet."}
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-lg border border-border-subtle bg-ivory-50 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-900">
                        {appt.bookingCode || appt.id.slice(0, 10)}
                      </span>
                      <Badge variant="gold">
                        {formatAppointmentStatus(appt.status, lang)}
                      </Badge>
                    </div>
                    <p className="mt-2 font-semibold text-navy-900">
                      {appt.bookingDate
                        ? `${appt.bookingDate} • ${
                            appt.timeSlot ? formatSlotLabel(appt.timeSlot) : ""
                          } (BST)`
                        : new Date(appt.scheduledAt).toLocaleString("en-AU")}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-600">
                      {formatAppointmentType(appt.type, lang)}
                      {appt.visaTitle ? ` • ${appt.visaTitle}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
