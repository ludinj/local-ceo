"use client";

import { InvitationResponseDialog } from "@/features/invitations/components/invitation-response-dialog";
import type { NotificationFeedItem } from "@/features/notifications/types";
import { getNotificationInteraction } from "@/features/notifications/types";

interface NotificationActionResolverProps {
  notification: NotificationFeedItem | null;
  onClose: () => void;
  onResolved: () => void;
}

export function NotificationActionResolver({
  notification,
  onClose,
  onResolved,
}: NotificationActionResolverProps) {
  if (!notification) {
    return null;
  }

  const interaction = getNotificationInteraction(notification.type);

  if (
    interaction.kind === "actionable" &&
    interaction.handler === "INVITATION_RESPONSE"
  ) {
    return (
      <InvitationResponseDialog
        notificationId={notification.id}
        open={true}
        onOpenChange={(open) => {
          if (!open) {
            onClose();
          }
        }}
        onResolved={onResolved}
      />
    );
  }

  return null;
}
