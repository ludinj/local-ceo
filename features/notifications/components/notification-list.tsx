"use client";

import { NotificationItem } from "@/features/notifications/components/notification-item";
import type { NotificationFeedItem } from "@/features/notifications/types";

interface NotificationListProps {
  notifications: NotificationFeedItem[];
  onSelect: (notification: NotificationFeedItem) => void;
}

export function NotificationList({
  notifications,
  onSelect,
}: NotificationListProps) {
  return (
    <ul className="divide-y divide-border">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onSelect={() => onSelect(notification)}
        />
      ))}
    </ul>
  );
}
