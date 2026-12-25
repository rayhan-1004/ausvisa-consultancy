import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const faqSchema = z.object({
  question: z.string().trim().min(5),
  questionBn: z.string().trim().nullable().optional(),
  answer: z.string().trim().min(5),
  answerBn: z.string().trim().nullable().optional(),
  category: z.string().trim().min(2).default("General"),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid FAQ." },
      { status: 400 }
    );
  }

  const count = await prisma.faq.count();
  const faq = await prisma.faq.create({
    data: { ...parsed.data, sortOrder: count + 1 },
  });

  revalidatePath("/");
  revalidatePath("/faq");
  return NextResponse.json({ ok: true, faq }, { status: 201 });
}
