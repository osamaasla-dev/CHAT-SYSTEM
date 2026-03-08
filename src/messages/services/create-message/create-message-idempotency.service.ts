import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  MessageRepository,
  type ChatMessageWithReceiptsRow,
} from '../../repositories/message.repository';
import type { MessageListItem } from '../../types/message-realtime.types';
import { GetChatMessagesPresentationService } from '../get-chat-messages/get-chat-messages-presentation.service';
import { MessageReceiptVisibilityService } from '../shared/message-receipt-visibility.service';

@Injectable()
export class CreateMessageIdempotencyService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
    private readonly getChatMessagesPresentationService: GetChatMessagesPresentationService,
  ) {}

  async resolveSenderReplay(params: {
    chatId: string;
    senderId: string;
    recipientIds: string[];
    clientMessageId: string;
    tx?: Prisma.TransactionClient;
  }): Promise<MessageListItem | null> {
    const { chatId, senderId, recipientIds, clientMessageId, tx } = params;

    const existingMessage =
      await this.messageRepository.findBySenderChatAndClientMessageId(
        chatId,
        senderId,
        clientMessageId,
        tx,
      );

    if (!existingMessage) {
      return null;
    }

    const existingMessageWithReceipts =
      await this.messageRepository.findByIdWithReceipts(existingMessage.id, tx);

    if (!existingMessageWithReceipts) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    return this.buildSenderMessageFromExisting({
      message: existingMessageWithReceipts,
      senderId,
      recipientIds,
      tx,
    });
  }

  private async buildSenderMessageFromExisting(params: {
    message: ChatMessageWithReceiptsRow;
    senderId: string;
    recipientIds: string[];
    tx?: Prisma.TransactionClient;
  }): Promise<MessageListItem> {
    const { message, senderId, recipientIds, tx } = params;

    const readReceiptsPolicies =
      await this.messageReceiptVisibilityService.getReadReceiptsPolicies(
        [senderId, ...recipientIds],
        tx,
      );

    const senderPolicy = readReceiptsPolicies.get(senderId);
    const recipientPolicies = recipientIds
      .map((recipientId) => readReceiptsPolicies.get(recipientId))
      .filter((policy): policy is NonNullable<typeof policy> =>
        Boolean(policy),
      );

    const canShowAdvancedTicksForMessage = (
      messageCreatedAt: Date,
    ): boolean => {
      if (!senderPolicy || recipientPolicies.length !== recipientIds.length) {
        return false;
      }

      if (
        !this.messageReceiptVisibilityService.canUserShareReadReceiptsForMessage(
          senderPolicy,
          messageCreatedAt,
        )
      ) {
        return false;
      }

      return recipientPolicies.every((recipientPolicy) =>
        this.messageReceiptVisibilityService.canUserShareReadReceiptsForMessage(
          recipientPolicy,
          messageCreatedAt,
        ),
      );
    };

    const [senderMessage] = this.getChatMessagesPresentationService.toItems({
      rows: [message],
      viewerId: senderId,
      recipientIds,
      canShowAdvancedTicksForMessage,
    });

    if (!senderMessage) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    return senderMessage;
  }
}
