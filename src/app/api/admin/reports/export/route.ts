import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

function csvEscape(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ].join("\r\n");
}

export async function GET(request: Request) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "applications";

  if (type === "leads") {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      include: { visaType: { select: { title: true, subclass: true } } },
    });

    const headers = [
      "ID",
      "Created At",
      "Source",
      "Full Name",
      "Phone",
      "Email",
      "Visa Interest",
      "Points Score",
      "Status",
      "Follow Up Date",
    ];
    const rows = leads.map((l) => [
      l.id,
      l.createdAt.toISOString(),
      l.source,
      l.fullName,
      l.phone,
      l.email,
      l.visaType ? `${l.visaType.title} (${l.visaType.subclass})` : "",
      l.pointsScore ?? "",
      l.status,
      l.followUpDate ? l.followUpDate.toISOString().slice(0, 10) : "",
    ]);

    return new NextResponse(toCsv(headers, rows), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ausvisa-leads-report.csv"',
        "Cache-Control": "private, no-store",
      },
    });
  }

  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { fullName: true, email: true, phone: true } },
      assignedConsultant: { select: { fullName: true } },
      visaType: { select: { title: true, subclass: true } },
    },
  });

  const headers = [
    "Application Code",
    "Status",
    "Visa Type",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Assigned Consultant",
    "Created At",
    "Submitted At",
  ];
  const rows = applications.map((a) => [
    a.applicationCode || a.referenceCode,
    a.status,
    `${a.visaType.title} (${a.visaType.subclass})`,
    a.customer.fullName,
    a.customer.email,
    a.customer.phone ?? "",
    a.assignedConsultant?.fullName ?? "Unassigned",
    a.createdAt.toISOString(),
    a.submittedAt ? a.submittedAt.toISOString() : "",
  ]);

  return new NextResponse(toCsv(headers, rows), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="ausvisa-applications-report.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
