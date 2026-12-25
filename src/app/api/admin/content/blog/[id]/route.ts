import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const patchBlogSchema = z.object({
  title: z.string().trim().min(3).optional(),
  titleBn: z.string().trim().nullable().optional(),
  excerpt: z.string().trim().min(10).optional(),
  excerptBn: z.string().trim().nullable().optional(),
  content: z.string().trim().min(20).optional(),
  category: z.string().trim().nullable().optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchBlogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blog update." },
        { status: 400 }
      );
    }

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.isPublished === true ? { publishedAt: new Date() } : {}),
      },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    return NextResponse.json({ ok: true, post });
  } catch (error) {
    console.error("Update blog error:", error);
    return NextResponse.json(
      { error: "Unable to update blog post." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRoles(["SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/blog");
  return NextResponse.json({ ok: true });
}
