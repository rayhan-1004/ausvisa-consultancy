import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { notifyUsersByRoles } from "@/lib/notifications";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z.string().trim().min(6, "Please enter a valid phone number.").max(30),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  visaTypeId: z.string().trim().optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your inquiry.")
    .max(2000),
  // Honeypot field — must stay empty for legitimate users
  companyWebsite: z.string().max(200).optional().or(z.literal("")),
});

// Simple per-IP in-memory rate limiter (max 5 submissions per 10 minutes)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return false;
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
    const ip = forwardedFor.split(",")[0]?.trim() || "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many inquiries submitted from this connection. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Please check the form fields.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    // Silent drop if honeypot is filled (bot submission)
    if (parsed.data.companyWebsite && parsed.data.companyWebsite.trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    let validVisaTypeId: string | null = null;
    if (parsed.data.visaTypeId) {
      const visaExists = await prisma.visaType.findUnique({
        where: { id: parsed.data.visaTypeId },
        select: { id: true },
      });
      validVisaTypeId = visaExists?.id ?? null;
    }

    const lead = await prisma.lead.create({
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email.toLowerCase(),
        visaTypeId: validVisaTypeId,
        message: parsed.data.message,
        source: "CONTACT_FORM",
        status: "NEW",
      },
      select: {
        id: true,
        source: true,
        createdAt: true,
      },
    });

    await notifyUsersByRoles({
      roles: ["SUPER_ADMIN", "STAFF"],
      type: "INFO",
      title: `New contact inquiry from ${parsed.data.fullName}`,
      titleBn: `${parsed.data.fullName} থেকে নতুন যোগাযোগ বার্তা`,
      message: `${parsed.data.fullName} (${parsed.data.phone}) submitted a contact inquiry.`,
      messageBn: `${parsed.data.fullName} (${parsed.data.phone}) একটি যোগাযোগ ফর্ম জমা দিয়েছেন।`,
      linkUrl: "/admin/leads",
    });

    return NextResponse.json({ ok: true, leadId: lead.id }, { status: 201 });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Unable to submit your inquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
