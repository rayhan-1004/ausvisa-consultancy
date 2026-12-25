import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Users | Admin | ${siteSettings.agencyName}`,
};

export default async function AdminUsersPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return (
    <AdminUsersClient
      users={users.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      }))}
    />
  );
}
