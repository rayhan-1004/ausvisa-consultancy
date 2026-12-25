import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const testimonialPatchSchema = z.object({
  clientName: z.string().trim().min(2).optional(),
  clientRole: z.string().trim().nullable().optional(),
  visaLabel: z.string().trim().nullable().optional(),
  quote: z.string().trim().min(10).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = testimonialPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update." },
      { status: 400 }
    );
  }

  const item = await prisma.testimonial.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath("/success-stories");
  return NextResponse.json({ ok: true, testimonial: item });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/success-stories");
  return NextResponse.json({ ok: true });
}
