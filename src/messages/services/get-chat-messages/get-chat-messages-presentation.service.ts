import { Injectable } from '@nestjs/common';
import type { ChatMessageWithReceiptsRow } from '../../repositories/message.repository';
import type { MessageListItem } from '../../types/message-realtime.types';
import { MessageReactionPresentationService } from '../reactions/message-reaction-presentation.service';

@Injectable()
export class GetChatMessagesPresentationService {
  constructor(
    private readonly messageReactionPresentationService: MessageReactionPresentationService,
  ) {}

  toItems(params: {
    rows: ChatMessageWithReceiptsRow[];
    viewerId: string;
    recipientIds: string[];
    canShowAdvancedTicksForMessage: (messageCreatedAt: Date) => boolean;
  }): MessageListItem[] {
    const { rows, viewerId, recipientIds, canShowAdvancedTicksForMessage } =
      params;
    const recipientIdsSet = new Set(recipientIds);

    return rows.map((message) => {
      const isOwn = message.senderId === viewerId;
      const isDeleted = Boolean(message.deletedAt);
      const myReceipt = message.receipts.find(
        (receipt) => receipt.userId === viewerId,
      );

      const isUnread =
        !isDeleted && !isOwn && Boolean(myReceipt && !myReceipt.seenAt);

      let visibleTicks: 1 | 2 = 1;
      let isBlue = false;

      if (isOwn && recipientIds.length > 0) {
        const recipientReceipts = message.receipts.filter((receipt) =>
          recipientIdsSet.has(receipt.userId),
        );

        const seenByAll =
          recipientReceipts.length === recipientIds.length &&
          recipientReceipts.every((receipt) => Boolean(receipt.seenAt));
        const deliveredToAll =
          recipientReceipts.length === recipientIds.length &&
          recipientReceipts.every(
            (receipt) =>
              Boolean(receipt.deliveredAt) || Boolean(receipt.seenAt),
          );

        if (seenByAll && canShowAdvancedTicksForMessage(message.createdAt)) {
          visibleTicks = 2;
          isBlue = true;
        } else if (deliveredToAll) {
          visibleTicks = 2;
        }
      }

      return {
        id: message.id,
        chatId: message.chatId,
        senderId: message.senderId,
        clientMessageId: message.clientMessageId,
        content: isDeleted ? null : message.content,
        contentType: message.contentType,
        reactions: this.messageReactionPresentationService.toSummary(
          message.reactions,
          viewerId,
        ),
        createdAt: message.createdAt.toISOString(),
        editedAt: message.editedAt?.toISOString() ?? null,
        isDeleted,
        isOwn,
        isUnread,
        ticks: {
          visibleTicks,
          isBlue,
        },
      };
    });
  }
}
