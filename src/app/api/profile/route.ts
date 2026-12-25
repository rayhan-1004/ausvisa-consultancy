import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { isValidBangladeshMobile } from "@/lib/points-calculator";

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || isValidBangladeshMobile(v), {
      message: "Please enter a valid Bangladesh mobile number (e.g. 01712345678).",
    }),
  address: z.string().trim().max(400).optional().or(z.literal("")),
  dateOfBirth: z.string().trim().max(30).optional().or(z.literal("")),
  passportNumber: z.string().trim().max(40).optional().or(z.literal("")),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      customerProfile: {
        select: {
          address: true,
          dateOfBirth: true,
          passportNumber: true,
          nationality: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details." },
        { status: 400 }
      );
    }

    const dobDate =
      parsed.data.dateOfBirth && parsed.data.dateOfBirth.length >= 8
        ? new Date(parsed.data.dateOfBirth)
        : null;

    if (dobDate && Number.isNaN(dobDate.getTime())) {
      return NextResponse.json(
        { error: "Please enter a valid date of birth." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.sub },
        data: {
          fullName: parsed.data.fullName,
          phone: parsed.data.phone || null,
        },
      });

      await tx.customerProfile.upsert({
        where: { userId: session.sub },
        update: {
          address: parsed.data.address || null,
          dateOfBirth: dobDate,
          passportNumber: parsed.data.passportNumber || null,
        },
        create: {
          userId: session.sub,
          address: parsed.data.address || null,
          dateOfBirth: dobDate,
          passportNumber: parsed.data.passportNumber || null,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Unable to update profile right now." },
      { status: 500 }
    );
  }
}
