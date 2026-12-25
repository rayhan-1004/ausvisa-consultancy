import type { NotificationType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function notifyUser(params: {
  userId: string;
  type: NotificationType;
  title: string;
  titleBn?: string;
  message: string;
  messageBn?: string;
  linkUrl?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        titleBn: params.titleBn ?? null,
        message: params.message,
        messageBn: params.messageBn ?? null,
        linkUrl: params.linkUrl ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}

export async function notifyUsersByRoles(params: {
  roles: Role[];
  type: NotificationType;
  title: string;
  titleBn?: string;
  message: string;
  messageBn?: string;
  linkUrl?: string;
}) {
  try {
    const users = await prisma.user.findMany({
      where: { role: { in: params.roles }, isActive: true },
      select: { id: true },
    });
    if (users.length === 0) return;

    await prisma.notification.createMany({
      data: users.map((u) => ({
        userId: u.id,
        type: params.type,
        title: params.title,
        titleBn: params.titleBn ?? null,
        message: params.message,
        messageBn: params.messageBn ?? null,
        linkUrl: params.linkUrl ?? null,
      })),
    });
  } catch (error) {
    console.error("Failed to create role notifications:", error);
  }
}
