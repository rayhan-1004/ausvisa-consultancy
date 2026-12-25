import { NextResponse } from "next/server";
import { getCurrentSession, type SessionPayload, type UserRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireApiRoles(
  allowedRoles: UserRole[]
): Promise<
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  // Verify user is still active in DB
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { isActive: true, role: true },
  });

  if (!user || !user.isActive) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Account is deactivated or unavailable." },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(user.role as UserRole)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: insufficient role permissions." },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    session: { ...session, role: user.role as UserRole },
  };
}

export function canConsultantOrAdminAccessApplication(
  session: SessionPayload,
  assignedConsultantId: string | null
): boolean {
  if (session.role === "SUPER_ADMIN") return true;
  if (session.role === "CONSULTANT") {
    return assignedConsultantId === session.sub;
  }
  return false;
}
