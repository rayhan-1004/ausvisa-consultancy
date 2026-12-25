import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, getDashboardPathForRole } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: `Client & Staff Sign In | ${siteSettings.agencyName}`,
};

export default async function LoginPage() {
  const session = await getCurrentSession();
  if (session) {
    redirect(getDashboardPathForRole(session.role));
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pt-10 pb-24 sm:py-16">
      <div className="mb-6 text-center">
        <Badge variant="gold" className="mb-3">
          Secure Portal Access
        </Badge>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-navy-900">
          Sign In to {siteSettings.agencyName}
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Clients are directed to their application dashboard; consultants and
          staff are directed to the admin portal.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-gold-600" aria-hidden="true" />
            Account Credentials
          </CardTitle>
          <CardDescription>
            Enter the email and password associated with your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <React.Suspense fallback={<div className="h-48 animate-pulse rounded bg-ivory-100" />}>
            <LoginForm />
          </React.Suspense>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-ink-600">
        Need help accessing your portal?{" "}
        <Link href="/contact" className="font-medium text-navy-900 underline">
          Contact our advisory desk
        </Link>
      </p>
    </section>
  );
}
