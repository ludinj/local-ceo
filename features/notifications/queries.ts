import "server-only";

import { reconcilePendingInvitationNotifications } from "@/features/invitations/notification-service";
import type { NotificationFilter } from "@/features/notifications/types";
import {
  getNotificationInteraction,
  validateInternalNotificationHref,
} from "@/features/notifications/types";
import { syncApplicationUser } from "@/lib/auth/sync-user";
import {
  countUnreadNotificationsForUser,
  getNotificationsForUser,
} from "@/lib/notifications/service";

const NOTIFICATION_PAGE_SIZE = 30;

export async function getNotificationFeed(
  filter: NotificationFilter,
) {
  const user = await syncApplicationUser();
  const invitationNotificationIds =
    await reconcilePendingInvitationNotifications(user.id);

  const [notifications, unreadCount] = await Promise.all([
    getNotificationsForUser(user.id, {
      limit: NOTIFICATION_PAGE_SIZE,
      ...(filter === "UNREAD" ? { unreadOnly: true } : {}),
      ...(filter === "ACTION_REQUIRED"
        ? { notificationIds: [...invitationNotificationIds.values()] }
        : {}),
    }),
    countUnreadNotificationsForUser(user.id),
  ]);

  const pendingInvitationNotificationIds = new Set(
    invitationNotificationIds.values(),
  );

  return {
    unreadCount,
    notifications: notifications.map((notification) => {
      const interaction = getNotificationInteraction(notification.type);
      const actionRequired =
        interaction.kind === "actionable" &&
        pendingInvitationNotificationIds.has(notification.id);
      const href =
        interaction.kind === "navigational"
          ? validateInternalNotificationHref(notification.link)
          : null;

      return {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt.toISOString(),
        readAt: notification.readAt?.toISOString() ?? null,
        icon: interaction.icon,
        interaction: interaction.kind,
        actionRequired,
        actionLabel:
          interaction.kind === "actionable"
            ? actionRequired
              ? "Respond"
              : "View status"
            : interaction.kind === "navigational"
              ? href
                ? interaction.actionLabel
                : null
              : null,
        href,
      };
    }),
  };
}
