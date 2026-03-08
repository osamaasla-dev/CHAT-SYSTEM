import type { NotificationType } from '@prisma/client';

export type NotificationData = {
  chatId?: string;
  messageId?: string;
};

export type NotificationListItem = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string | null;
  actorId: string | null;
  chatId: string | null;
  messageId: string | null;
  data: NotificationData | null;
  readAt: string | null;
  createdAt: string;
};
export type NotificationUnreadCountResult = {
  unreadCount: number;
};

export type NotificationRealtimeTarget = {
  userId: string;
  unreadCount: number;
  notification: NotificationListItem;
};
