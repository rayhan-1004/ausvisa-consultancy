import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const storySchema = z.object({
  slug: z.string().trim().min(3).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(5),
  clientLabel: z.string().trim().min(2),
  visaTypeId: z.string().trim().nullable().optional(),
  summary: z.string().trim().min(10),
  outcomeNote: z.string().trim().nullable().optional(),
  timeline: z.string().trim().nullable().optional(),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = storySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid success story." },
      { status: 400 }
    );
  }

  const story = await prisma.successStory.create({
    data: {
      ...parsed.data,
      visaTypeId: parsed.data.visaTypeId || null,
    },
  });

  revalidatePath("/success-stories");
  return NextResponse.json({ ok: true, story }, { status: 201 });
}
