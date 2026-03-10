import { Injectable } from '@nestjs/common';
import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';
import type { MessageReceiptRealtimeUpdate } from '../../types/message-realtime.types';
import type { SyncDeliveredGroup } from '../../types/sync-delivered-messages.types';
import type { MessageSummaryRow } from '../../repositories/message.repository';

@Injectable()
export class MessageReceiptRealtimeUpdateService {
  constructor(
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
  ) {}

  async buildSeenUpdates(params: {
    senderGroups: Map<string, MessageSummaryRow[]>;
    chatId: string;
    recipientId: string;
  }): Promise<MessageReceiptRealtimeUpdate[]> {
    const { senderGroups, chatId, recipientId } = params;
    const updates: MessageReceiptRealtimeUpdate[] = [];
    const senderIds = [...senderGroups.keys()];

    if (senderIds.length === 0) {
      return updates;
    }

    const policies =
      await this.messageReceiptVisibilityService.getReadReceiptsPolicies([
        recipientId,
        ...senderIds,
      ]);
    const recipientPolicy = policies.get(recipientId);

    if (!recipientPolicy) {
      return updates;
    }

    for (const [senderId, messages] of senderGroups.entries()) {
      const senderPolicy = policies.get(senderId);
      if (!senderPolicy) {
        continue;
      }

      const blueMessageIds: string[] = [];
      const grayMessageIds: string[] = [];

      for (const message of messages) {
        const canShowAdvancedTicks =
          this.messageReceiptVisibilityService.canShowAdvancedTicksForMessageBetweenPolicies(
            senderPolicy,
            recipientPolicy,
            message.createdAt,
          );

        if (canShowAdvancedTicks) {
          blueMessageIds.push(message.id);
        } else {
          grayMessageIds.push(message.id);
        }
      }

      if (blueMessageIds.length > 0) {
        updates.push({
          targetUserId: senderId,
          chatId,
          messageIds: blueMessageIds,
          ticks: { visibleTicks: 2, isBlue: true },
        });
      }

      if (grayMessageIds.length > 0) {
        updates.push({
          targetUserId: senderId,
          chatId,
          messageIds: grayMessageIds,
          ticks: { visibleTicks: 2, isBlue: false },
        });
      }
    }

    return updates;
  }

  buildDeliveredUpdates(params: {
    senderGroups: Map<string, SyncDeliveredGroup>;
  }): MessageReceiptRealtimeUpdate[] {
    const { senderGroups } = params;
    const updates: MessageReceiptRealtimeUpdate[] = [];

    for (const group of senderGroups.values()) {
      updates.push({
        targetUserId: group.senderId,
        chatId: group.chatId,
        messageIds: group.messageIds,
        ticks: { visibleTicks: 2, isBlue: false },
      });
    }

    return updates;
  }
}
