import { redirect } from "next/navigation";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (!isAdminRole(session.role)) {
    redirect("/dashboard");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { fullName: true, email: true, role: true, isActive: true },
  });

  if (!user || !user.isActive || !isAdminRole(user.role)) {
    redirect("/login");
  }

  return (
    <AdminShell
      userName={user.fullName}
      userEmail={user.email}
      role={user.role}
    >
      {children}
    </AdminShell>
  );
}
