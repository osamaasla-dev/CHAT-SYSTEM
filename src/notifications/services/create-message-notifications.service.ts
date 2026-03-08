import { Injectable } from '@nestjs/common';
import { NotificationType, type Prisma } from '@prisma/client';
import { NotificationsSettingsService } from 'src/settings/features/notifications/notifications-settings.service';
import { NotificationRepository } from '../repositories/notification.repository';
import type { NotificationRealtimeTarget } from '../types/notification.types';
import { NotificationPresentationService } from './notification-presentation.service';

const MESSAGE_PREVIEW_MAX_LENGTH = 160;

const toMessagePreview = (content: string): string => {
  const firstLine =
    content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.length > 0) ?? '';
  const normalized = firstLine.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return 'New message';
  }

  if (normalized.length <= MESSAGE_PREVIEW_MAX_LENGTH) {
    return normalized;
  }

  return `${normalized.slice(0, MESSAGE_PREVIEW_MAX_LENGTH - 3)}...`;
};

@Injectable()
export class CreateMessageNotificationsService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly notificationsSettingsService: NotificationsSettingsService,
    private readonly notificationPresentationService: NotificationPresentationService,
  ) {}

  async createForMessage(params: {
    senderId: string;
    senderName: string;
    chatId: string;
    messageId: string;
    content: string;
    recipientIds: string[];
    unreadRecipientIds: string[];
    mutedRecipientIds: string[];
    sentAt: Date;
    tx?: Prisma.TransactionClient;
  }): Promise<NotificationRealtimeTarget[]> {
    const {
      senderId,
      senderName,
      chatId,
      messageId,
      content,
      recipientIds,
      unreadRecipientIds,
      mutedRecipientIds,
      sentAt,
      tx,
    } = params;

    if (recipientIds.length === 0 || unreadRecipientIds.length === 0) {
      return [];
    }

    const unreadRecipientSet = new Set(unreadRecipientIds);
    const mutedRecipientSet = new Set(mutedRecipientIds);
    const candidates = recipientIds.filter(
      (recipientId) =>
        unreadRecipientSet.has(recipientId) &&
        !mutedRecipientSet.has(recipientId),
    );

    if (candidates.length === 0) {
      return [];
    }

    const messageNotificationsEnabledMap =
      await this.notificationsSettingsService.getMessageNotificationsEnabledMap(
        candidates,
        tx,
      );

    const targetUserIds = candidates.filter(
      (recipientId) =>
        messageNotificationsEnabledMap.get(recipientId) !== false,
    );

    if (targetUserIds.length === 0) {
      return [];
    }

    const preview = toMessagePreview(content);
    const createRows: Prisma.NotificationCreateManyInput[] = targetUserIds.map(
      (userId) => ({
        userId,
        type: NotificationType.MESSAGE,
        title: senderName,
        body: preview,
        actorId: senderId,
        chatId,
        messageId,
        data: {
          chatId,
          messageId,
        },
        createdAt: sentAt,
      }),
    );

    await this.notificationRepository.createMany(createRows, tx);

    const [createdRows, unreadCountRows] = await Promise.all([
      this.notificationRepository.findUnreadMessageNotificationsByMessageAndUsers(
        messageId,
        targetUserIds,
        tx,
      ),
      this.notificationRepository.countUnreadByUsers(targetUserIds, tx),
    ]);

    const unreadCountMap = new Map<string, number>(
      unreadCountRows.map((row) => [row.userId, row.unreadCount]),
    );

    return createdRows.map((row) => ({
      userId: row.userId,
      unreadCount: unreadCountMap.get(row.userId) ?? 0,
      notification: this.notificationPresentationService.toItem(row),
    }));
  }
}
