import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const faqPatchSchema = z.object({
  question: z.string().trim().min(5).optional(),
  questionBn: z.string().trim().nullable().optional(),
  answer: z.string().trim().min(5).optional(),
  answerBn: z.string().trim().nullable().optional(),
  category: z.string().trim().min(2).optional(),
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
  const parsed = faqPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid FAQ update." },
      { status: 400 }
    );
  }

  const faq = await prisma.faq.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/faq");
  return NextResponse.json({ ok: true, faq });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await prisma.faq.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/faq");
  return NextResponse.json({ ok: true });
}
