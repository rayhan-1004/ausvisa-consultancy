import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT", "STAFF"]);
  if (!auth.ok) return auth.response;

  const appointments = await prisma.appointment.findMany({
    orderBy: { scheduledAt: "desc" },
    include: {
      visaType: { select: { title: true, subclass: true } },
    },
  });

  return NextResponse.json({ appointments });
}
