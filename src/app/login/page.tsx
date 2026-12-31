import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, getDashboardPathForRole } from "@/lib/auth";
import { AuthLayout } from "@/components/auth/AuthLayout";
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
    <AuthLayout
      title="Sign in to your file"
      intro="See your application status, upload documents and check consultation times. Staff use the same sign-in."
    >
      <React.Suspense
        fallback={<div className="h-80 animate-pulse rounded-lg bg-ivory-100" />}
      >
        <LoginForm />
      </React.Suspense>
      <p className="mt-8 text-center text-sm text-ink-600">
        Trouble signing in?{" "}
        <Link href="/contact" className="font-medium text-navy-900 underline underline-offset-4">
          Contact us
        </Link>
      </p>
    </AuthLayout>
  );
}
