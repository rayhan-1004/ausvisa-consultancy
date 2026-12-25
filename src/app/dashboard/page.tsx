import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, CheckCircle2, FileText, User } from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const metadata: Metadata = {
  title: `Client Dashboard | ${siteSettings.agencyName}`,
};

export default async function CustomerDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (isAdminRole(session.role)) {
    redirect("/admin");
  }

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">Client Portal</Badge>
            <Badge variant="neutral">Role: {session.role}</Badge>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900">
            Welcome, {session.fullName}
          </h1>
          <p className="mt-1 text-sm text-ink-600">{session.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className={buttonClasses({ variant: "secondary", size: "sm" })}>
            Back to Website
          </Link>
          <LogoutButton variant="primary" />
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <FileText className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>My Applications</CardTitle>
            <CardDescription>
              Application tracking, document checklists, and status updates will
              appear here in upcoming steps.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-600">
              Status: Foundation Ready
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Calendar className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Consultations</CardTitle>
            <CardDescription>
              View scheduled advisory sessions with your assigned Australian visa
              consultant.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-600">
              No appointments booked yet
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <User className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Applicant Profile</CardTitle>
            <CardDescription>
              Keep passport, education, and English test details current for
              faster eligibility reviews.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Account authenticated &amp; protected
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
