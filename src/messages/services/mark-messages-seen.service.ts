import { Injectable, Logger } from '@nestjs/common';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
import {
  MessageReceiptRepository,
  type PendingSeenReceiptRow,
} from '../repositories/message-receipt.repository';
import {
  MessageRepository,
  type MessageSummaryRow,
} from '../repositories/message.repository';
import { MessageReceiptRealtimeUpdateService } from './message-receipt-realtime-update.service';
import { MarkMessagesSeenGroupingService } from './mark-messages-seen-grouping.service';
import { MarkMessagesSeenValidationService } from './mark-messages-seen-validation.service';
import type {
  MarkMessagesSeenResult,
  MarkMessagesSeenTransactionResult,
} from '../types/mark-messages-seen.types';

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
  ) {}

  async execute(params: {
    chatId: string;
    userId: string;
  }): Promise<MarkMessagesSeenResult> {
    const { chatId, userId } = params;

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
            return {
              updatedCount: 0,
              messageIds: [],
              senderGroups: new Map<string, MessageSummaryRow[]>(),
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

          return {
            updatedCount: updateResult.count,
            messageIds,
            senderGroups,
          };
        },
      );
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
