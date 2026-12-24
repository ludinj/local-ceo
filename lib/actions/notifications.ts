"use server";

import { syncApplicationUser } from "@/lib/auth/sync-user";
import type {
  NotificationFeedData,
  NotificationFilter,
} from "@/features/notifications/types";
import { NOTIFICATION_FILTERS } from "@/features/notifications/types";
import { getNotificationFeed } from "@/features/notifications/queries";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications/service";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type NotificationFeedActionResult =
  | { success: true; data: NotificationFeedData }
  | { success: false; error: string };

export async function getNotificationFeedAction(
  filter: NotificationFilter,
): Promise<NotificationFeedActionResult> {
  if (!NOTIFICATION_FILTERS.includes(filter)) {
    return { success: false, error: "Invalid notification filter." };
  }

  try {
    return {
      success: true,
      data: await getNotificationFeed(filter),
    };
  } catch (error) {
    console.error("Load notification feed failed:", error);
    return {
      success: false,
      error: "Unable to load notifications.",
    };
  }
}

export type NotificationMutationResult =
  | { success: true }
  | { success: false; error: string };

export async function markNotificationReadAction(
  notificationId: string,
): Promise<NotificationMutationResult> {
  if (typeof notificationId !== "string" || !UUID_REGEX.test(notificationId)) {
    return { success: false, error: "Notification not found." };
  }

  try {
    const user = await syncApplicationUser();
    const notification = await markNotificationRead(notificationId, user.id);

    if (!notification) {
      return { success: false, error: "Notification not found." };
    }

    return { success: true };
  } catch (error) {
    console.error("Mark notification read failed:", error);
    return {
      success: false,
      error: "Unable to update this notification.",
    };
  }
}

export async function markAllNotificationsReadAction(): Promise<NotificationMutationResult> {
  try {
    const user = await syncApplicationUser();
    await markAllNotificationsRead(user.id);
    return { success: true };
  } catch (error) {
    console.error("Mark all notifications read failed:", error);
    return {
      success: false,
      error: "Unable to mark notifications as read.",
    };
  }
}
