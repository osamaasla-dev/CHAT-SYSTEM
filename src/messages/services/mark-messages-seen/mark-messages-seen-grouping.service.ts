import { Injectable } from '@nestjs/common';
import type { MessageSummaryRow } from '../../repositories/message.repository';

@Injectable()
export class MarkMessagesSeenGroupingService {
  buildSenderGroups(
    messageSummaries: MessageSummaryRow[],
    currentUserId: string,
  ): Map<string, MessageSummaryRow[]> {
    const senderGroups = new Map<string, MessageSummaryRow[]>();

    for (const messageSummary of messageSummaries) {
      if (messageSummary.senderId === currentUserId) {
        continue;
      }

      const existing = senderGroups.get(messageSummary.senderId);
      if (existing) {
        existing.push(messageSummary);
      } else {
        senderGroups.set(messageSummary.senderId, [messageSummary]);
      }
    }

    return senderGroups;
  }
}
