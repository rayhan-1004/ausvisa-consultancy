import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.notification.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Notification not found." },
      { status: 404 }
    );
  }
  if (existing.userId !== session.sub) {
    return NextResponse.json(
      { error: "Forbidden: you can only mark your own notifications as read." },
      { status: 403 }
    );
  }

  await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });

  return NextResponse.json({ ok: true });
}
