import type { AppIconName } from "@/components/ui/app-icon";

export type NotificationFilter = "ALL" | "UNREAD" | "ACTION_REQUIRED";

export const NOTIFICATION_FILTERS: NotificationFilter[] = [
  "ALL",
  "UNREAD",
  "ACTION_REQUIRED",
];

type NotificationInteractionDefinition =
  | {
      kind: "informational";
      icon: AppIconName;
    }
  | {
      kind: "navigational";
      icon: AppIconName;
      actionLabel: string;
    }
  | {
      kind: "actionable";
      icon: AppIconName;
      actionLabel: string;
      handler: "INVITATION_RESPONSE";
    };

export const NOTIFICATION_TYPE_DEFINITIONS = {
  INVITATION: {
    kind: "actionable",
    icon: "building",
    actionLabel: "Review invitation",
    handler: "INVITATION_RESPONSE",
  },
  NAVIGATIONAL: {
    kind: "navigational",
    icon: "info",
    actionLabel: "Open",
  },
} as const satisfies Record<string, NotificationInteractionDefinition>;

export function getNotificationInteraction(
  type: string,
): NotificationInteractionDefinition {
  if (Object.hasOwn(NOTIFICATION_TYPE_DEFINITIONS, type)) {
    return NOTIFICATION_TYPE_DEFINITIONS[
      type as keyof typeof NOTIFICATION_TYPE_DEFINITIONS
    ];
  }

  return { kind: "informational", icon: "info" };
}

export function validateInternalNotificationHref(
  href: string | null | undefined,
): string | null {
  if (
    !href ||
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(href)
  ) {
    return null;
  }

  try {
    const internalOrigin = "https://local-ceo.invalid";
    const url = new URL(href, internalOrigin);

    if (url.origin !== internalOrigin || url.username || url.password) {
      return null;
    }

    const isApplicationRoute =
      url.pathname === "/" ||
      url.pathname === "/home" ||
      /^\/companies\/[a-zA-Z0-9_-]+(?:\/members)?$/.test(url.pathname);

    if (!isApplicationRoute) {
      return null;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export interface NotificationFeedItem {
  id: string;
  type: string;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  icon: AppIconName;
  interaction: NotificationInteractionDefinition["kind"];
  actionRequired: boolean;
  actionLabel: string | null;
  href: string | null;
}

export interface NotificationFeedData {
  notifications: NotificationFeedItem[];
  unreadCount: number;
}
