import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getDashboardPathForRole, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (checkRateLimit(`register:${ip}`, 6, 10 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            "Too many registration attempts. Please try again later. / অনেকবার রেজিস্ট্রেশন চেষ্টা করা হয়েছে, অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Invalid registration details.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        passwordHash,
        role: "CUSTOMER",
        customerProfile: {
          create: {
            preferredLanguage: "en",
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
      },
    });

    await setSessionCookie({
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    return NextResponse.json(
      {
        user,
        redirectTo: getDashboardPathForRole(user.role),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        error:
          "Unable to complete registration right now. Please verify the database connection.",
      },
      { status: 500 }
    );
  }
}
