import { Injectable } from '@nestjs/common';
import type { NotificationListRow } from '../repositories/notification.repository';
import type {
  NotificationData,
  NotificationListItem,
} from '../types/notification.types';

const toNotificationData = (
  value: NotificationListRow['data'],
): NotificationData | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const chatId = typeof record.chatId === 'string' ? record.chatId : undefined;
  const messageId =
    typeof record.messageId === 'string' ? record.messageId : undefined;

  if (!chatId && !messageId) {
    return null;
  }

  return {
    ...(chatId ? { chatId } : {}),
    ...(messageId ? { messageId } : {}),
  };
};

@Injectable()
export class NotificationPresentationService {
  toItem(row: NotificationListRow): NotificationListItem {
    return {
      id: row.id,
      userId: row.userId,
      type: row.type,
      title: row.title,
      body: row.body,
      actorId: row.actorId,
      chatId: row.chatId,
      messageId: row.messageId,
      data: toNotificationData(row.data),
      readAt: row.readAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
