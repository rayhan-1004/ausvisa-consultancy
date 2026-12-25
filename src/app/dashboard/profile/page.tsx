import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileClient } from "@/components/dashboard/ProfileClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `My Profile | ${siteSettings.agencyName}`,
};

export default async function DashboardProfilePage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?next=/dashboard/profile");
  }
  if (isAdminRole(session.role)) {
    redirect("/admin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      fullName: true,
      email: true,
      phone: true,
      customerProfile: {
        select: {
          address: true,
          dateOfBirth: true,
          passportNumber: true,
        },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const dobStr = user.customerProfile?.dateOfBirth
    ? user.customerProfile.dateOfBirth.toISOString().slice(0, 10)
    : "";

  return (
    <DashboardShell userName={user.fullName} userEmail={user.email}>
      <ProfileClient
        initial={{
          fullName: user.fullName,
          email: user.email,
          phone: user.phone ?? "",
          address: user.customerProfile?.address ?? "",
          dateOfBirth: dobStr,
          passportNumber: user.customerProfile?.passportNumber ?? "",
        }}
      />
    </DashboardShell>
  );
}
