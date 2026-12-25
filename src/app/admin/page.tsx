import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, ClipboardList, Shield, Users } from "lucide-react";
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
  title: `Admin & Consultant Workspace | ${siteSettings.agencyName}`,
};

export default async function AdminDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (!isAdminRole(session.role)) {
    redirect("/dashboard");
  }

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy">Staff &amp; Advisory Portal</Badge>
            <Badge variant="gold">Role: {session.role}</Badge>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900">
            {session.fullName}
          </h1>
          <p className="mt-1 text-sm text-ink-600">{session.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className={buttonClasses({ variant: "secondary", size: "sm" })}>
            View Public Site
          </Link>
          <LogoutButton variant="primary" />
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <ClipboardList className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Visa Catalog</CardTitle>
            <CardDescription>
              10 Australian visa subclasses configured with checklists and
              editable service charges.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="neutral">Step 1 Seeded</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Briefcase className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Client Applications</CardTitle>
            <CardDescription>
              Case management, document verification, and status history
              workflows.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="neutral">Placeholder</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Users className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Leads &amp; Bookings</CardTitle>
            <CardDescription>
              Track eligibility inquiries and scheduled client consultations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="neutral">Placeholder</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Shield className="mb-2 h-5 w-5 text-gold-600" aria-hidden="true" />
            <CardTitle>Role Access</CardTitle>
            <CardDescription>
              Protected by signed HTTP-only JWT sessions and Next.js proxy role
              guards.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="gold">Active</Badge>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
