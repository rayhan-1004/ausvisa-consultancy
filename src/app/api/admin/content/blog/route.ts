import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const createBlogSchema = z.object({
  title: z.string().trim().min(3),
  titleBn: z.string().trim().nullable().optional(),
  slug: z.string().trim().min(3).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens."),
  excerpt: z.string().trim().min(10),
  excerptBn: z.string().trim().nullable().optional(),
  content: z.string().trim().min(20),
  category: z.string().trim().nullable().optional(),
  readTimeMins: z.coerce.number().int().min(1).max(60).optional().default(5),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = createBlogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blog post." },
        { status: 400 }
      );
    }

    const post = await prisma.blogPost.create({
      data: {
        ...parsed.data,
        authorId: auth.session.sub,
        publishedAt: parsed.data.isPublished ? new Date() : null,
      },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    return NextResponse.json({ ok: true, post }, { status: 201 });
  } catch (error) {
    console.error("Create blog error:", error);
    return NextResponse.json(
      { error: "Unable to create blog post (slug may already exist)." },
      { status: 400 }
    );
  }
}
