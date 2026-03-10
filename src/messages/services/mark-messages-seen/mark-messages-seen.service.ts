import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { NotificationRealtimeEventsService } from 'src/notifications/services/notification-realtime-events.service';
import { NotificationReadSyncService } from 'src/notifications/services/notification-read-sync.service';
import {
  MessageReceiptRepository,
  type PendingSeenReceiptRow,
} from '../../repositories/message-receipt.repository';
import {
  MessageRepository,
  type MessageSummaryRow,
} from '../../repositories/message.repository';
import { MessageReceiptRealtimeUpdateService } from '../shared/message-receipt-realtime-update.service';
import { MarkMessagesSeenGroupingService } from './mark-messages-seen-grouping.service';
import { MarkMessagesSeenValidationService } from './mark-messages-seen-validation.service';
import type {
  MarkMessagesSeenResult,
  MarkMessagesSeenTransactionResult,
} from '../../types/mark-messages-seen.types';

@Injectable()
export class MarkMessagesSeenService {
  private readonly logger = new Logger(MarkMessagesSeenService.name);

  constructor(
    private readonly chatAccessService: ChatAccessService,
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptRepository: MessageReceiptRepository,
    private readonly markMessagesSeenValidationService: MarkMessagesSeenValidationService,
    private readonly markMessagesSeenGroupingService: MarkMessagesSeenGroupingService,
    private readonly messageReceiptRealtimeUpdateService: MessageReceiptRealtimeUpdateService,
    private readonly notificationReadSyncService: NotificationReadSyncService,
    private readonly notificationRealtimeEventsService: NotificationRealtimeEventsService,
  ) {}

  async execute(params: {
    chatId: string;
    userId: string;
  }): Promise<MarkMessagesSeenResult> {
    const chatId = params.chatId.trim();
    const { userId } = params;

    if (!chatId) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    this.logger.log(
      `Marking messages as seen in chat ${chatId} for user ${userId} started`,
    );

    const now = new Date();

    const txResult =
      await this.chatAccessService.withTransaction<MarkMessagesSeenTransactionResult>(
        async (tx) => {
          await this.markMessagesSeenValidationService.ensureCanMarkSeen(
            chatId,
            userId,
            tx,
          );

          const pendingReceipts: PendingSeenReceiptRow[] =
            await this.messageReceiptRepository.findPendingMessageIdsToMarkSeen(
              chatId,
              userId,
              tx,
            );

          if (pendingReceipts.length === 0) {
            await this.chatAccessService.markChatReadForUser(
              chatId,
              userId,
              now,
              tx,
            );
            const notificationsMarkedAsReadCount =
              await this.notificationReadSyncService.markChatMessageNotificationsRead(
                {
                  userId,
                  chatId,
                  readAt: now,
                  tx,
                },
              );

            return {
              updatedCount: 0,
              messageIds: [],
              senderGroups: new Map<string, MessageSummaryRow[]>(),
              notificationsMarkedAsReadCount,
            };
          }

          const messageIds = pendingReceipts.map((item) => item.messageId);
          const messageSummaries: MessageSummaryRow[] =
            await this.messageRepository.findSummariesByIds(messageIds, tx);

          const senderGroups =
            this.markMessagesSeenGroupingService.buildSenderGroups(
              messageSummaries,
              userId,
            );

          const updateResult =
            await this.messageReceiptRepository.markMessagesSeenInChatForUser(
              chatId,
              userId,
              now,
              tx,
            );

          await this.chatAccessService.markChatReadForUser(
            chatId,
            userId,
            now,
            tx,
          );
          const notificationsMarkedAsReadCount =
            await this.notificationReadSyncService.markChatMessageNotificationsRead(
              {
                userId,
                chatId,
                readAt: now,
                tx,
              },
            );

          return {
            updatedCount: updateResult.count,
            messageIds,
            senderGroups,
            notificationsMarkedAsReadCount,
          };
        },
      );

    if (txResult.notificationsMarkedAsReadCount > 0) {
      const unreadNotificationsCount =
        await this.notificationReadSyncService.getUnreadCount(userId);
      this.notificationRealtimeEventsService.emitUnreadCountUpdated({
        userId,
        unreadCount: unreadNotificationsCount,
      });
    }

    const realtimeUpdates =
      await this.messageReceiptRealtimeUpdateService.buildSeenUpdates({
        senderGroups: txResult.senderGroups,
        chatId,
        recipientId: userId,
      });

    this.logger.log(
      `Marking messages as seen in chat ${chatId} for user ${userId} success`,
    );

    return {
      updatedCount: txResult.updatedCount,
      messageIds: txResult.messageIds,
      realtimeUpdates,
    };
  }
}
