import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getLiveSiteSettings } from "@/lib/site-settings-server";
import { getCurrentSession } from "@/lib/auth";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Site Settings | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminSettingsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const live = await getLiveSiteSettings();

  return (
    <AdminSettingsClient
      initial={{
        agencyName: live.agencyName,
        tagline: live.tagline,
        phone: live.phone,
        whatsappNumber: live.whatsappNumber,
        email: live.email,
        address: live.address,
        officeHours: live.officeHours,
        facebookUrl: live.facebookUrl ?? "",
        linkedinUrl: live.linkedinUrl ?? "",
        youtubeUrl: live.youtubeUrl ?? "",
        instagramUrl: live.instagramUrl ?? "",
        bkashNumber: live.bkashNumber,
        nagadNumber: live.nagadNumber,
        bankDetails: live.bankDetails,
      }}
    />
  );
}
