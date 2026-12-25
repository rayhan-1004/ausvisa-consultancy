import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";
import { siteSettings as defaultSettings } from "@/config/site-settings";

const settingsPatchSchema = z.object({
  agencyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200).nullable().optional(),
  phone: z.string().trim().min(6).max(40),
  whatsappNumber: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(160),
  address: z.string().trim().min(5).max(400),
  officeHours: z.string().trim().max(160).nullable().optional(),
  facebookUrl: z.string().trim().max(300).nullable().optional(),
  linkedinUrl: z.string().trim().max(300).nullable().optional(),
  youtubeUrl: z.string().trim().max(300).nullable().optional(),
  instagramUrl: z.string().trim().max(300).nullable().optional(),
  bkashNumber: z.string().trim().max(120).nullable().optional(),
  nagadNumber: z.string().trim().max(120).nullable().optional(),
  bankDetails: z.string().trim().max(600).nullable().optional(),
});

export async function GET() {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const settings = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = settingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid site settings." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        agencyName: d.agencyName,
        tagline: d.tagline ?? null,
        phone: d.phone,
        whatsappNumber: d.whatsappNumber.replace(/\D/g, ""),
        email: d.email,
        address: d.address,
        officeHours: d.officeHours ?? null,
        facebookUrl: d.facebookUrl || null,
        linkedinUrl: d.linkedinUrl || null,
        youtubeUrl: d.youtubeUrl || null,
        instagramUrl: d.instagramUrl || null,
        bkashNumber: d.bkashNumber || null,
        nagadNumber: d.nagadNumber || null,
        bankDetails: d.bankDetails || null,
      },
      create: {
        id: "default",
        agencyName: d.agencyName,
        tagline: d.tagline ?? defaultSettings.tagline,
        phone: d.phone,
        whatsappNumber: d.whatsappNumber.replace(/\D/g, ""),
        email: d.email,
        address: d.address,
        officeHours: d.officeHours ?? defaultSettings.officeHours,
        disclaimerEn: defaultSettings.disclaimerEn,
        disclaimerBn: defaultSettings.disclaimerBn,
        facebookUrl: d.facebookUrl || null,
        linkedinUrl: d.linkedinUrl || null,
        youtubeUrl: d.youtubeUrl || null,
        instagramUrl: d.instagramUrl || null,
        bkashNumber: d.bkashNumber || null,
        nagadNumber: d.nagadNumber || null,
        bankDetails: d.bankDetails || null,
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/contact");
    revalidatePath("/about");

    return NextResponse.json({ ok: true, settings: updated });
  } catch (error) {
    console.error("Update site settings error:", error);
    return NextResponse.json(
      { error: "Unable to save site settings." },
      { status: 500 }
    );
  }
}
