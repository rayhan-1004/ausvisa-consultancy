import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const leadPatchSchema = z.object({
  status: z
    .enum(["NEW", "CALLED", "INTERESTED", "APPLIED", "LOST"])
    .optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  followUpDate: z.string().trim().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN", "CONSULTANT", "STAFF"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = leadPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lead update." },
        { status: 400 }
      );
    }

    const followUp =
      parsed.data.followUpDate === undefined
        ? undefined
        : parsed.data.followUpDate
          ? new Date(parsed.data.followUpDate)
          : null;

    if (followUp && Number.isNaN(followUp.getTime())) {
      return NextResponse.json(
        { error: "Invalid follow-up date." },
        { status: 400 }
      );
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        ...(followUp !== undefined ? { followUpDate: followUp } : {}),
      },
      select: {
        id: true,
        status: true,
        notes: true,
        followUpDate: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ ok: true, lead: updated });
  } catch (error) {
    console.error("Update lead error:", error);
    return NextResponse.json(
      { error: "Unable to update lead." },
      { status: 500 }
    );
  }
}
