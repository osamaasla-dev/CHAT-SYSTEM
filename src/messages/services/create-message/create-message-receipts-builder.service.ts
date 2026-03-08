import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { RecipientContextMap } from '../../types/create-message.types';

@Injectable()
export class CreateMessageReceiptsBuilderService {
  build(params: {
    participantIds: string[];
    senderId: string;
    messageId: string;
    sentAt: Date;
    recipientsContext: RecipientContextMap;
  }): Prisma.MessageReceiptUncheckedCreateInput[] {
    const { participantIds, senderId, messageId, sentAt, recipientsContext } =
      params;

    return participantIds.map((participantId) => {
      if (participantId === senderId) {
        return {
          messageId,
          userId: participantId,
          sentAt,
        };
      }

      const recipientContext = recipientsContext.get(participantId);

      return {
        messageId,
        userId: participantId,
        sentAt,
        deliveredAt:
          recipientContext?.isOnline && !recipientContext?.isViewingChat
            ? sentAt
            : null,
        seenAt: recipientContext?.isViewingChat ? sentAt : null,
      };
    });
  }
}
