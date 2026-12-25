import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const patchUserSchema = z.object({
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(72, "Password is too long.")
    .optional(),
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
    const parsed = patchUserSchema.safeParse(body);
    if (
      !parsed.success ||
      (parsed.data.isActive === undefined && !parsed.data.newPassword)
    ) {
      return NextResponse.json(
        { error: parsed.success ? "No changes provided." : parsed.error.issues[0]?.message || "Invalid payload." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, isActive: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // Never allow deactivating the last active SUPER_ADMIN
    if (target.role === "SUPER_ADMIN" && parsed.data.isActive === false) {
      const activeSuperAdmins = await prisma.user.count({
        where: { role: "SUPER_ADMIN", isActive: true },
      });
      if (activeSuperAdmins <= 1) {
        return NextResponse.json(
          { error: "Cannot deactivate the last active Super Admin account." },
          { status: 400 }
        );
      }
    }

    const updateData: { isActive?: boolean; passwordHash?: string } = {};
    if (parsed.data.isActive !== undefined) {
      updateData.isActive = parsed.data.isActive;
    }
    if (parsed.data.newPassword) {
      updateData.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, fullName: true, email: true, role: true, isActive: true },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { error: "Unable to update user." },
      { status: 500 }
    );
  }
}
