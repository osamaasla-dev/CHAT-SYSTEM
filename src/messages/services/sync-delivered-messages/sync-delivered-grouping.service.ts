import { Injectable } from '@nestjs/common';
import type { PendingDeliveryReceiptRow } from '../../repositories/message-receipt.repository';
import type { SyncDeliveredGroup } from '../../types/sync-delivered-messages.types';

@Injectable()
export class SyncDeliveredGroupingService {
  buildSenderGroups(
    pendingDeliveries: PendingDeliveryReceiptRow[],
  ): Map<string, SyncDeliveredGroup> {
    const senderGroups = new Map<string, SyncDeliveredGroup>();

    for (const row of pendingDeliveries) {
      const groupKey = `${row.message.senderId}:${row.message.chatId}`;
      const existing = senderGroups.get(groupKey);

      if (existing) {
        existing.messageIds.push(row.messageId);
        continue;
      }

      senderGroups.set(groupKey, {
        senderId: row.message.senderId,
        chatId: row.message.chatId,
        messageIds: [row.messageId],
      });
    }

    return senderGroups;
  }
}
