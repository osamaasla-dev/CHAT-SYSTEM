import { Injectable, Logger } from '@nestjs/common';
import { MessageReceiptRepository } from '../../repositories/message-receipt.repository';
import { MessageRepository } from '../../repositories/message.repository';
import { MessageReceiptRealtimeUpdateService } from '../shared/message-receipt-realtime-update.service';
import { SyncDeliveredGroupingService } from './sync-delivered-grouping.service';
import type {
  SyncDeliveredGroup,
  SyncDeliveredMessagesResult,
  SyncDeliveredTransactionResult,
} from '../../types/sync-delivered-messages.types';

@Injectable()
export class SyncDeliveredMessagesService {
  private readonly logger = new Logger(SyncDeliveredMessagesService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptRepository: MessageReceiptRepository,
    private readonly syncDeliveredGroupingService: SyncDeliveredGroupingService,
    private readonly messageReceiptRealtimeUpdateService: MessageReceiptRealtimeUpdateService,
  ) {}

  async execute(userId: string): Promise<SyncDeliveredMessagesResult> {
    this.logger.log(`Sync delivered messages for user ${userId} started`);

    const deliveredAt = new Date();

    const txResult =
      await this.messageRepository.withTransaction<SyncDeliveredTransactionResult>(
        async (tx) => {
          const pendingDeliveries =
            await this.messageReceiptRepository.findPendingDeliveriesForUser(
              userId,
              tx,
            );

          if (pendingDeliveries.length === 0) {
            return {
              updatedCount: 0,
              messageIds: [] as string[],
              senderGroups: new Map<string, SyncDeliveredGroup>(),
            };
          }

          const updateResult =
            await this.messageReceiptRepository.markMessagesDeliveredForUser(
              userId,
              deliveredAt,
              tx,
            );

          const senderGroups =
            this.syncDeliveredGroupingService.buildSenderGroups(
              pendingDeliveries,
            );

          return {
            updatedCount: updateResult.count,
            messageIds: pendingDeliveries.map((row) => row.messageId),
            senderGroups,
          };
        },
      );

    if (txResult.updatedCount === 0) {
      this.logger.log(
        `Sync delivered messages for user ${userId} success with no updates`,
      );
      return {
        updatedCount: 0,
        messageIds: [],
        realtimeUpdates: [],
      };
    }

    const realtimeUpdates =
      this.messageReceiptRealtimeUpdateService.buildDeliveredUpdates({
        senderGroups: txResult.senderGroups,
      });

    this.logger.log(
      `Sync delivered messages for user ${userId} success updated=${txResult.updatedCount}`,
    );

    return {
      updatedCount: txResult.updatedCount,
      messageIds: txResult.messageIds,
      realtimeUpdates,
    };
  }
}
