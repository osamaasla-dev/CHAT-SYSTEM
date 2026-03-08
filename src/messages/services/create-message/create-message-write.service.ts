import { Injectable, Logger } from '@nestjs/common';
import { MessageContentType, type Prisma } from '@prisma/client';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { CreateMessageNotificationsService } from 'src/notifications/services/create-message-notifications.service';
import { MessageReceiptRepository } from '../../repositories/message-receipt.repository';
import { MessageRepository } from '../../repositories/message.repository';
import type { CreateMessageResult } from '../../types/create-message.types';
import { CreateMessageBlockValidationService } from './create-message-block-validation.service';
import { CreateMessageIdempotencyService } from './create-message-idempotency.service';
import { CreateMessagePresentationService } from './create-message-presentation.service';
import { CreateMessageReceiptsBuilderService } from './create-message-receipts-builder.service';
import { CreateMessageRecipientContextService } from './create-message-recipient-context.service';
import { CreateMessageTicksService } from './create-message-ticks.service';

@Injectable()
export class CreateMessageWriteService {
  private readonly logger = new Logger(CreateMessageWriteService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptRepository: MessageReceiptRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly createMessageBlockValidationService: CreateMessageBlockValidationService,
    private readonly createMessageIdempotencyService: CreateMessageIdempotencyService,
    private readonly createMessageRecipientContextService: CreateMessageRecipientContextService,
    private readonly createMessageTicksService: CreateMessageTicksService,
    private readonly createMessageReceiptsBuilderService: CreateMessageReceiptsBuilderService,
    private readonly createMessagePresentationService: CreateMessagePresentationService,
    private readonly createMessageNotificationsService: CreateMessageNotificationsService,
  ) {}

  async executeInTransaction(params: {
    chatId: string;
    senderId: string;
    senderName: string;
    content: string;
    clientMessageId?: string;
    tx: Prisma.TransactionClient;
  }): Promise<CreateMessageResult> {
    const { chatId, senderId, senderName, content, clientMessageId, tx } =
      params;
    const chat = await this.chatAccessService.getChatWithAllParticipantsForUser(
      chatId,
      senderId,
      tx,
    );

    const participantIds = chat.participants.map(
      (participant) => participant.userId,
    );
    const recipientIds = participantIds.filter(
      (participantId) => participantId !== senderId,
    );

    if (clientMessageId) {
      const replayedMessage =
        await this.createMessageIdempotencyService.resolveSenderReplay({
          chatId,
          senderId,
          recipientIds,
          clientMessageId,
          tx,
        });

      if (replayedMessage) {
        this.logger.log(
          `Idempotent replay for chat ${chatId} sender=${senderId} clientMessageId=${clientMessageId}`,
        );

        return {
          message: replayedMessage,
          chatId,
          senderId,
          realtimeTargets: [],
          notificationTargets: [],
        };
      }
    }

    await this.createMessageBlockValidationService.ensureNoPrivateBlock(
      chat,
      senderId,
      tx,
    );

    const message = await this.messageRepository.create(
      {
        chatId,
        senderId,
        content,
        clientMessageId,
        contentType: MessageContentType.TEXT,
      },
      tx,
    );

    const sentAt = message.createdAt;
    const recipientsContext =
      await this.createMessageRecipientContextService.build(
        recipientIds,
        chatId,
      );

    const receiptRows = this.createMessageReceiptsBuilderService.build({
      participantIds,
      senderId,
      messageId: message.id,
      sentAt,
      recipientsContext,
    });

    const unreadRecipientIds = recipientIds.filter((recipientId) => {
      const recipientContext = recipientsContext.get(recipientId);
      return !recipientContext?.isViewingChat;
    });

    await this.messageReceiptRepository.createMany(receiptRows, tx);
    await this.chatAccessService.touchLastMessageAt(chatId, sentAt, tx);
    await this.chatAccessService.restoreDeletedParticipants(
      chatId,
      recipientIds,
      tx,
    );
    await this.chatAccessService.incrementUnreadCountForParticipants(
      chatId,
      unreadRecipientIds,
      tx,
    );

    const senderTicks = await this.createMessageTicksService.computeSenderTick({
      senderId,
      recipientIds,
      recipientContext: recipientsContext,
      tx,
    });

    const createMessageResult =
      this.createMessagePresentationService.buildResult({
        message,
        senderId,
        recipientIds,
        recipientContext: recipientsContext,
        senderTicks,
      });

    const mutedRecipientIds = chat.participants
      .filter(
        (participant) =>
          participant.userId !== senderId &&
          participant.notificationsMuted &&
          (!participant.muteUntil || participant.muteUntil > sentAt),
      )
      .map((participant) => participant.userId);

    const notificationTargets =
      await this.createMessageNotificationsService.createForMessage({
        senderId,
        senderName,
        chatId,
        messageId: message.id,
        content,
        recipientIds,
        unreadRecipientIds,
        mutedRecipientIds,
        sentAt,
        tx,
      });

    return {
      ...createMessageResult,
      notificationTargets,
    };
  }
}
