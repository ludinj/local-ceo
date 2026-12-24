"use client";

import { AppIcon } from "@/components/ui/app-icon";
import { Typography } from "@/components/ui/typography";
import type { NotificationFeedItem } from "@/features/notifications/types";

const TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

interface NotificationItemProps {
  notification: NotificationFeedItem;
  onSelect: () => void;
}

export function NotificationItem({
  notification,
  onSelect,
}: NotificationItemProps) {
  const isUnread = notification.readAt === null;

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <AppIcon name={notification.icon} size="sm" />
        </span>

        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex items-start justify-between gap-2">
            <Typography
              variant="small"
              className="text-sm font-semibold leading-5"
            >
              {notification.title}
            </Typography>
            {isUnread ? (
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                <span className="sr-only">Unread</span>
              </span>
            ) : null}
          </span>
          <Typography
            variant="muted"
            as="span"
            className="line-clamp-2 text-xs leading-5"
          >
            {notification.message}
          </Typography>
          <span className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Typography variant="muted" as="span" className="text-[11px]">
              {TIMESTAMP_FORMATTER.format(new Date(notification.createdAt))}
            </Typography>
            {notification.actionLabel ? (
              <Typography
                variant="small"
                className="text-xs font-semibold text-primary"
              >
                {notification.actionLabel}
              </Typography>
            ) : null}
          </span>
        </span>
      </button>
    </li>
  );
}
