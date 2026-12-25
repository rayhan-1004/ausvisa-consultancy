import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const testimonialSchema = z.object({
  clientName: z.string().trim().min(2),
  clientRole: z.string().trim().nullable().optional(),
  visaLabel: z.string().trim().nullable().optional(),
  quote: z.string().trim().min(10),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid testimonial." },
      { status: 400 }
    );
  }

  const count = await prisma.testimonial.count();
  const item = await prisma.testimonial.create({
    data: { ...parsed.data, sortOrder: count + 1 },
  });

  revalidatePath("/success-stories");
  return NextResponse.json({ ok: true, testimonial: item }, { status: 201 });
}
