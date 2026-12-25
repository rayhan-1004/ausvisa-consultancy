import type { Metadata } from "next";
import { redirect } from "next/navigation";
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
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: `Create Client Account | ${siteSettings.agencyName}`,
};

export default async function RegisterPage() {
  const session = await getCurrentSession();
  if (session) {
    redirect(getDashboardPathForRole(session.role));
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pt-10 pb-24 sm:py-16">
      <div className="mb-6 text-center">
        <Badge variant="gold" className="mb-3">
          Client Onboarding
        </Badge>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-navy-900">
          Create Your Client Account
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Register to track visa eligibility assessments, document checklists,
          and consultation appointments.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal Details</CardTitle>
          <CardDescription>
            Your information is kept confidential and used only for your visa
            advisory file.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </section>
  );
}
