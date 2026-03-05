import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { MessageContentType, type Prisma } from '@prisma/client';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MessageReceiptRepository } from '../repositories/message-receipt.repository';
import {
  MessageRepository,
  type ChatMessageWithReceiptsRow,
} from '../repositories/message.repository';
import { MESSAGE_RATE_LIMITS } from '../constants/rate-limit.constants';
import type { CreateMessageResult } from '../types/create-message.types';
import { CreateMessagePresentationService } from './create-message-presentation.service';
import { CreateMessageRecipientContextService } from './create-message-recipient-context.service';
import { CreateMessageReceiptsBuilderService } from './create-message-receipts-builder.service';
import { CreateMessageTicksService } from './create-message-ticks.service';
import { MessageRealtimeEventsService } from './message-realtime-events.service';
import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';
import { GetChatMessagesPresentationService } from './get-chat-messages-presentation.service';
import type { MessageListItem } from '../types/message-realtime.types';

type ChatWithParticipants = Awaited<
  ReturnType<ChatAccessService['getChatWithParticipants']>
>;

@Injectable()
export class CreateMessageService {
  private readonly logger = new Logger(CreateMessageService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptRepository: MessageReceiptRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly blocksService: BlocksService,
    private readonly rateLimitService: RateLimitService,
    private readonly createMessageRecipientContextService: CreateMessageRecipientContextService,
    private readonly createMessageTicksService: CreateMessageTicksService,
    private readonly createMessageReceiptsBuilderService: CreateMessageReceiptsBuilderService,
    private readonly createMessagePresentationService: CreateMessagePresentationService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
    private readonly getChatMessagesPresentationService: GetChatMessagesPresentationService,
  ) {}

  async execute(params: {
    currentUser: CurrentUserType;
    chatId: string;
    content: string;
    clientMessageId?: string;
  }): Promise<CreateMessageResult> {
    const { currentUser, chatId } = params;
    const content = params.content.trim();
    const clientMessageId = params.clientMessageId?.trim() || undefined;

    if (!content) {
      throw new BadRequestException('EMPTY_MESSAGE_CONTENT');
    }

    const { keyPrefix, limit, windowSeconds } =
      MESSAGE_RATE_LIMITS.createMessage;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: currentUser.id,
      limit,
      windowSeconds,
      logContext: `messages:create senderId=${currentUser.id} chatId=${chatId}`,
    });

    this.logger.log(
      `Creating message in chat ${chatId} by user ${currentUser.id} started`,
    );

    const result = await this.messageRepository.withTransaction(async (tx) => {
      const chat = await this.chatAccessService.getChatWithParticipantsForUser(
        chatId,
        currentUser.id,
        tx,
      );
      const participantIds = chat.participants.map(
        (participant) => participant.userId,
      );
      const recipientIds = participantIds.filter(
        (participantId) => participantId !== currentUser.id,
      );

      if (clientMessageId) {
        const existingMessage =
          await this.messageRepository.findBySenderChatAndClientMessageId(
            chatId,
            currentUser.id,
            clientMessageId,
            tx,
          );

        if (existingMessage) {
          const existingMessageWithReceipts =
            await this.messageRepository.findByIdWithReceipts(
              existingMessage.id,
              tx,
            );

          if (!existingMessageWithReceipts) {
            throw new BadRequestException('MESSAGE_NOT_FOUND');
          }

          const senderMessage = await this.buildSenderMessageFromExisting({
            message: existingMessageWithReceipts,
            senderId: currentUser.id,
            recipientIds,
            tx,
          });

          this.logger.log(
            `Idempotent replay for chat ${chatId} sender=${currentUser.id} clientMessageId=${clientMessageId}`,
          );

          return {
            message: senderMessage,
            chatId,
            senderId: currentUser.id,
            realtimeTargets: [],
          };
        }
      }

      await this.ensureNoPrivateBlock(chat, currentUser.id, tx);

      const message = await this.messageRepository.create(
        {
          chatId,
          senderId: currentUser.id,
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
        senderId: currentUser.id,
        messageId: message.id,
        sentAt,
        recipientsContext,
      });

      await this.messageReceiptRepository.createMany(receiptRows, tx);
      await this.chatAccessService.touchLastMessageAt(chatId, sentAt, tx);

      const senderTicks =
        await this.createMessageTicksService.computeSenderTick({
          senderId: currentUser.id,
          recipientIds,
          recipientContext: recipientsContext,
          tx,
        });

      return this.createMessagePresentationService.buildResult({
        message,
        senderId: currentUser.id,
        recipientIds,
        recipientContext: recipientsContext,
        senderTicks,
      });
    });

    this.logger.log(
      `Creating message in chat ${chatId} by user ${currentUser.id} success`,
    );

    if (result.realtimeTargets.length > 0) {
      this.messageRealtimeEventsService.emitMessageCreated(result);
    }

    return result;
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

  private async ensureNoPrivateBlock(
    chat: ChatWithParticipants,
    senderId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    if (chat.type !== 'PRIVATE') {
      return;
    }

    const otherParticipant = chat.participants.find(
      (participant) => participant.userId !== senderId,
    );

    if (!otherParticipant) {
      throw new BadRequestException('CHAT_PARTICIPANT_MISSING');
    }

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      senderId,
      otherParticipant.userId,
      tx,
    );

    if (hasBlock) {
      throw new BadRequestException('BLOCKED');
    }
  }
}
