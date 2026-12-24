"use client";

import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { NotificationList } from "@/features/notifications/components/notification-list";
import { useNotifications } from "@/features/notifications/components/notification-provider";
import type {
  NotificationFeedItem,
  NotificationFilter,
} from "@/features/notifications/types";

const FILTERS: { value: NotificationFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "UNREAD", label: "Unread" },
  { value: "ACTION_REQUIRED", label: "Action Required" },
];

interface NotificationPopoverProps {
  onSelect: (notification: NotificationFeedItem) => void;
}

export function NotificationPopover({
  onSelect,
}: NotificationPopoverProps) {
  const {
    notifications,
    unreadCount,
    filter,
    isLoading,
    error,
    isMarkingAllRead,
    loadFilter,
    refreshNotifications,
    markAllAsRead,
  } = useNotifications();

  return (
    <div className="flex max-h-[min(78vh,42rem)] min-h-80 flex-col">
      <div className="space-y-3 border-b border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <Typography variant="header-4">Notifications</Typography>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={unreadCount === 0 || isMarkingAllRead}
            onClick={() => void markAllAsRead()}
            className="text-xs"
          >
            {isMarkingAllRead ? "Marking..." : "Mark all as read"}
          </Button>
        </div>

        <div
          role="group"
          aria-label="Filter notifications"
          className="flex gap-1 rounded-lg bg-muted p-1"
        >
          {FILTERS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={filter === option.value ? "default" : "ghost"}
              aria-pressed={filter === option.value}
              onClick={() => void loadFilter(option.value)}
              className="min-w-0 flex-1 px-2 text-xs"
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {isLoading ? (
          <div className="flex min-h-36 items-center justify-center gap-2 p-6">
            <AppIcon
              name="bell"
              size="sm"
              className="animate-pulse text-muted-foreground"
            />
            <Typography variant="muted" className="text-sm">
              Loading notifications...
            </Typography>
          </div>
        ) : error ? (
          <div className="flex min-h-36 flex-col items-center justify-center gap-3 p-6 text-center">
            <Typography variant="muted" className="text-sm">
              {error}
            </Typography>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refreshNotifications()}
            >
              Try again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex min-h-36 flex-col items-center justify-center gap-2 p-6 text-center">
            <AppIcon
              name="info"
              size="md"
              className="text-muted-foreground"
            />
            <Typography variant="muted" className="text-sm">
              {filter === "UNREAD"
                ? "You have no unread notifications."
                : filter === "ACTION_REQUIRED"
                  ? "You have no notifications requiring action."
                  : "You have no notifications yet."}
            </Typography>
          </div>
        ) : (
          <NotificationList
            notifications={notifications}
            onSelect={onSelect}
          />
        )}
      </div>
    </div>
  );
}
