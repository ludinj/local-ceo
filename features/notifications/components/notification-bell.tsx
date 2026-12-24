"use client";

import { useEffect, useState } from "react";

import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { NotificationPopover } from "@/features/notifications/components/notification-popover";
import { useNotifications } from "@/features/notifications/components/notification-provider";

interface NotificationBellProps {
  placement: "sidebar" | "header";
}

export function NotificationBell({ placement }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    unreadCount,
    ensureLoaded,
    refreshNotifications,
    selectNotification,
  } = useNotifications();

  useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      void refreshNotifications();
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={isOpen}
            className="relative text-sidebar-foreground"
          >
            <AppIcon name="bell" size="md" />
            {unreadCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-5 text-destructive-foreground">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
          </Button>
        }
      />

      <PopoverContent
        side={placement === "sidebar" ? "right" : "bottom"}
        align={placement === "sidebar" ? "start" : "end"}
        sideOffset={placement === "sidebar" ? 8 : 6}
        className="w-[min(26rem,calc(100vw-1rem))] overflow-hidden p-0"
      >
        <NotificationPopover
          onSelect={(notification) => {
            setIsOpen(false);
            void selectNotification(notification);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
