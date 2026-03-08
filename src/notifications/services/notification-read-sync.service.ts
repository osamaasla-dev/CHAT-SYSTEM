import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { NotificationRepository } from '../repositories/notification.repository';

@Injectable()
export class NotificationReadSyncService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async markChatMessageNotificationsRead(params: {
    userId: string;
    chatId: string;
    readAt: Date;
    tx?: Prisma.TransactionClient;
  }): Promise<number> {
    const result =
      await this.notificationRepository.markUnreadMessageNotificationsReadForChat(
        params.userId,
        params.chatId,
        params.readAt,
        params.tx,
      );

    return result.count;
  }

  async getUnreadCount(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.notificationRepository.countUnreadByUser(userId, tx);
  }
}
