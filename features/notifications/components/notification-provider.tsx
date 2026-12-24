"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/ui/toaster";
import type {
  NotificationFeedItem,
  NotificationFilter,
} from "@/features/notifications/types";
import {
  getNotificationInteraction,
  validateInternalNotificationHref,
} from "@/features/notifications/types";
import {
  getNotificationFeedAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/notifications";
import { NotificationActionResolver } from "@/features/notifications/components/notification-action-resolver";

interface NotificationContextValue {
  notifications: NotificationFeedItem[];
  unreadCount: number;
  filter: NotificationFilter;
  isLoading: boolean;
  error: string | null;
  isMarkingAllRead: boolean;
  activeNotification: NotificationFeedItem | null;
  ensureLoaded: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  loadFilter: (filter: NotificationFilter) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  selectNotification: (notification: NotificationFeedItem) => Promise<void>;
  closeActiveNotification: () => void;
  resolveActiveNotification: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<NotificationFeedItem[]>(
    [],
  );
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<NotificationFilter>("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);
  const [activeNotification, setActiveNotification] =
    useState<NotificationFeedItem | null>(null);
  const hasLoaded = useRef(false);
  const initialLoad = useRef<Promise<void> | null>(null);
  const requestId = useRef(0);

  const loadNotifications = useCallback(
    async (nextFilter: NotificationFilter): Promise<boolean> => {
      const currentRequest = ++requestId.current;
      setFilter(nextFilter);
      setIsLoading(true);
      setError(null);

      try {
        const result = await getNotificationFeedAction(nextFilter);

        if (currentRequest !== requestId.current) {
          return false;
        }

        if (!result.success) {
          setError(result.error);
          return false;
        }

        setNotifications(result.data.notifications);
        setUnreadCount(result.data.unreadCount);
        hasLoaded.current = true;
        return true;
      } catch {
        if (currentRequest === requestId.current) {
          setError("Unable to load notifications.");
        }
        return false;
      } finally {
        if (currentRequest === requestId.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  const ensureLoaded = useCallback(async () => {
    if (hasLoaded.current) {
      return;
    }

    if (initialLoad.current) {
      await initialLoad.current;
      return;
    }

    const request = loadNotifications("ALL").then(() => undefined);
    initialLoad.current = request;

    try {
      await request;
    } finally {
      if (initialLoad.current === request) {
        initialLoad.current = null;
      }
    }
  }, [loadNotifications]);

  const refreshNotifications = useCallback(async () => {
    if (initialLoad.current) {
      await initialLoad.current;
      return;
    }

    if (!hasLoaded.current) {
      await ensureLoaded();
      return;
    }

    await loadNotifications(filter);
  }, [ensureLoaded, filter, loadNotifications]);

  const loadFilter = useCallback(
    async (nextFilter: NotificationFilter) => {
      await loadNotifications(nextFilter);
    },
    [loadNotifications],
  );

  const markAllAsRead = useCallback(async () => {
    if (isMarkingAllRead || unreadCount === 0) {
      return;
    }

    setIsMarkingAllRead(true);

    try {
      const result = await markAllNotificationsReadAction();

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      await loadNotifications(filter);
    } catch {
      toast.error("Unable to mark notifications as read.");
    } finally {
      setIsMarkingAllRead(false);
    }
  }, [filter, isMarkingAllRead, loadNotifications, toast, unreadCount]);

  const selectNotification = useCallback(
    async (notification: NotificationFeedItem) => {
      let result: Awaited<ReturnType<typeof markNotificationReadAction>>;

      try {
        result = await markNotificationReadAction(notification.id);
      } catch {
        toast.error("Unable to update this notification.");
        return;
      }

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (notification.readAt === null) {
        const readAt = new Date().toISOString();
        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id ? { ...item, readAt } : item,
          ),
        );
        setUnreadCount((current) => Math.max(0, current - 1));
      }

      const interaction = getNotificationInteraction(notification.type);

      if (
        interaction.kind === "actionable" &&
        interaction.handler === "INVITATION_RESPONSE"
      ) {
        setActiveNotification(notification);
      } else if (interaction.kind === "navigational") {
        const href = validateInternalNotificationHref(notification.href);

        if (href) {
          router.push(href);
        }
      }

      void loadNotifications(filter);
    },
    [filter, loadNotifications, router, toast],
  );

  const closeActiveNotification = useCallback(() => {
    setActiveNotification(null);
  }, []);

  const resolveActiveNotification = useCallback(() => {
    setActiveNotification(null);
    void loadNotifications(filter);
    router.refresh();
  }, [filter, loadNotifications, router]);

  const contextValue: NotificationContextValue = {
    notifications,
    unreadCount,
    filter,
    isLoading,
    error,
    isMarkingAllRead,
    activeNotification,
    ensureLoaded,
    refreshNotifications,
    loadFilter,
    markAllAsRead,
    selectNotification,
    closeActiveNotification,
    resolveActiveNotification,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <NotificationActionResolver
        notification={activeNotification}
        onClose={closeActiveNotification}
        onResolved={resolveActiveNotification}
      />
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }

  return context;
}
