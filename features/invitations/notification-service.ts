import "server-only";

import { getMyPendingInvitations } from "@/features/invitations/queries";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications/service";
import { Prisma } from "@/lib/generated/prisma/client";

function invitationIdFromMetadata(metadata: unknown): string | null {
  if (
    metadata &&
    typeof metadata === "object" &&
    !Array.isArray(metadata) &&
    "invitationId" in metadata &&
    typeof metadata.invitationId === "string"
  ) {
    return metadata.invitationId;
  }

  return null;
}

function invitationIdFromDedupeKey(dedupeKey: string | null): string | null {
  const prefix = "invitation:";

  return dedupeKey?.startsWith(prefix)
    ? dedupeKey.slice(prefix.length)
    : null;
}

async function ensureInvitationNotification(
  input: Parameters<typeof createNotification>[0],
): Promise<string> {
  try {
    const notification = await createNotification(input);
    return notification.id;
  } catch (error) {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002" ||
      !input.dedupeKey
    ) {
      throw error;
    }

    const existing = await prisma.notification.findUnique({
      where: { dedupeKey: input.dedupeKey },
      select: { id: true, recipientId: true },
    });

    if (existing?.recipientId === input.recipientId) {
      return existing.id;
    }

    throw error;
  }
}

export async function reconcilePendingInvitationNotifications(
  recipientId: string,
): Promise<Map<string, string>> {
  let invitations: Awaited<ReturnType<typeof getMyPendingInvitations>>;

  try {
    invitations = await getMyPendingInvitations();
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") {
      return new Map();
    }

    throw error;
  }

  if (invitations.length === 0) {
    return new Map();
  }

  const existingNotifications = await prisma.notification.findMany({
    where: { recipientId, type: "INVITATION" },
    select: { id: true, dedupeKey: true, metadata: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  const existingByInvitation = new Map<
    string,
    (typeof existingNotifications)[number]
  >();

  for (const notification of existingNotifications) {
    const invitationId =
      invitationIdFromMetadata(notification.metadata) ??
      invitationIdFromDedupeKey(notification.dedupeKey);

    if (invitationId && !existingByInvitation.has(invitationId)) {
      existingByInvitation.set(invitationId, notification);
    }
  }

  const notificationIds = new Map<string, string>();

  for (const invitation of invitations) {
    const dedupeKey = `invitation:${invitation.id}`;
    const existing = existingByInvitation.get(invitation.id);

    if (existing) {
      if (existing.dedupeKey !== dedupeKey) {
        await prisma.notification.updateMany({
          where: {
            id: existing.id,
            recipientId,
            dedupeKey: null,
          },
          data: { dedupeKey },
        });
      }

      notificationIds.set(invitation.id, existing.id);
      continue;
    }

    const notificationId = await ensureInvitationNotification({
      recipientId,
      companyId: invitation.company.id,
      actorType: "USER",
      actorId: invitation.inviter.id,
      type: "INVITATION",
      title: "Company invitation",
      message: `You have been invited to join ${invitation.company.name} as ${invitation.role}.`,
      link: "/home",
      metadata: {
        invitationId: invitation.id,
        companyId: invitation.company.id,
        role: invitation.role,
      },
      dedupeKey,
    });

    notificationIds.set(invitation.id, notificationId);
  }

  return notificationIds;
}
