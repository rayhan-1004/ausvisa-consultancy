import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, getDashboardPathForRole } from "@/lib/auth";
import { AuthLayout } from "@/components/auth/AuthLayout";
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
    <AuthLayout
      title="Create your client account"
      intro="One place for your eligibility results, document checklist and appointments. We use your details only for your visa file."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
