import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { MessageReceiptVisibilityService } from '../shared/message-receipt-visibility.service';
import type { RecipientContextMap } from '../../types/create-message.types';
import type { MessageTickState } from '../../types/message-realtime.types';

@Injectable()
export class CreateMessageTicksService {
  constructor(
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
  ) {}

  async computeSenderTick(params: {
    senderId: string;
    recipientIds: string[];
    recipientContext: RecipientContextMap;
    tx?: Prisma.TransactionClient;
  }): Promise<MessageTickState> {
    const { senderId, recipientIds, recipientContext, tx } = params;

    if (recipientIds.length === 0) {
      return { visibleTicks: 1, isBlue: false };
    }

    const canShowAdvancedTicks =
      await this.messageReceiptVisibilityService.canShowAdvancedTicksForRecipients(
        senderId,
        recipientIds,
        tx,
      );

    const allRecipientsViewing = recipientIds.every(
      (recipientId) => recipientContext.get(recipientId)?.isViewingChat,
    );
    if (allRecipientsViewing && canShowAdvancedTicks) {
      return { visibleTicks: 2, isBlue: true };
    }

    const allRecipientsOnline = recipientIds.every(
      (recipientId) => recipientContext.get(recipientId)?.isOnline,
    );
    if (allRecipientsOnline) {
      return { visibleTicks: 2, isBlue: false };
    }

    return { visibleTicks: 1, isBlue: false };
  }
}
