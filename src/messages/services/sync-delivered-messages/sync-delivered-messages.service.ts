import { BadRequestException, Injectable, Logger } from '@nestjs/common';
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
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    this.logger.log(
      `Sync delivered messages for user ${normalizedUserId} started`,
    );

    const deliveredAt = new Date();

    const txResult =
      await this.messageRepository.withTransaction<SyncDeliveredTransactionResult>(
        async (tx) => {
          const pendingDeliveries =
            await this.messageReceiptRepository.findPendingDeliveriesForUser(
              normalizedUserId,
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
              normalizedUserId,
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
        `Sync delivered messages for user ${normalizedUserId} success with no updates`,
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
      `Sync delivered messages for user ${normalizedUserId} success updated=${txResult.updatedCount}`,
    );

    return {
      updatedCount: txResult.updatedCount,
      messageIds: txResult.messageIds,
      realtimeUpdates,
    };
  }
}
