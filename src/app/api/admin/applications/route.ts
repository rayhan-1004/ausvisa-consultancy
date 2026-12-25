import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const visaTypeId = searchParams.get("visaTypeId")?.trim() || "";
  const consultantId = searchParams.get("consultantId")?.trim() || "";

  const where: Record<string, unknown> = {};

  if (auth.session.role === "CONSULTANT") {
    where.assignedConsultantId = auth.session.sub;
  } else if (consultantId === "UNASSIGNED") {
    where.assignedConsultantId = null;
  } else if (consultantId) {
    where.assignedConsultantId = consultantId;
  }

  if (status) where.status = status;
  if (visaTypeId) where.visaTypeId = visaTypeId;
  if (q) {
    where.OR = [
      { applicationCode: { contains: q, mode: "insensitive" } },
      { referenceCode: { contains: q, mode: "insensitive" } },
      { customer: { fullName: { contains: q, mode: "insensitive" } } },
      { customer: { email: { contains: q, mode: "insensitive" } } },
      { customer: { phone: { contains: q, mode: "insensitive" } } },
    ];
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      customer: { select: { id: true, fullName: true, email: true, phone: true } },
      assignedConsultant: { select: { id: true, fullName: true, email: true } },
      visaType: { select: { id: true, slug: true, subclass: true, title: true } },
      _count: { select: { documents: true } },
    },
  });

  return NextResponse.json({ applications });
}
