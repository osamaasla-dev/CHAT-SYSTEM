import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { MessageRepository } from '../../repositories/message.repository';
import { MessageReceiptVisibilityService } from '../shared/message-receipt-visibility.service';
import { GetChatMessagesPresentationService } from './get-chat-messages-presentation.service';
import type { GetChatMessagesResult } from '../../types/get-chat-messages.types';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

@Injectable()
export class GetChatMessagesService {
  private readonly logger = new Logger(GetChatMessagesService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
    private readonly getChatMessagesPresentationService: GetChatMessagesPresentationService,
  ) {}

  async execute(params: {
    chatId: string;
    userId: string;
    limit?: number;
    cursor?: string;
  }): Promise<GetChatMessagesResult> {
    const chatId = params.chatId.trim();
    const { userId, cursor } = params;
    const requestedLimit = params.limit ?? DEFAULT_LIMIT;
    const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);

    if (!chatId) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    this.logger.log(
      `Fetching messages for chat ${chatId} user=${userId} limit=${limit} cursor=${
        cursor ?? 'null'
      }`,
    );

    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      chatId,
      userId,
    );
    const activeParticipants = chat.participants;
    const currentParticipant = activeParticipants.find(
      (participant) => participant.userId === userId,
    );

    if (!currentParticipant) {
      this.logger.warn(
        `Participant record not found for user ${userId} in chat ${chatId}`,
      );
      throw new BadRequestException('NOT_CHAT_PARTICIPANT');
    }

    const recipientIds = activeParticipants
      .map((participant) => participant.userId)
      .filter((participantId) => participantId !== userId);

    const readReceiptsPolicies =
      await this.messageReceiptVisibilityService.getReadReceiptsPolicies([
        userId,
        ...recipientIds,
      ]);

    const senderPolicy = readReceiptsPolicies.get(userId);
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

    const rows = await this.messageRepository.findChatMessagesPaginated(
      chatId,
      limit,
      cursor,
      currentParticipant.clearChatAt ?? undefined,
    );

    const nextCursor = rows.length > limit ? rows.pop()!.id : null;
    const items = this.getChatMessagesPresentationService.toItems({
      rows,
      viewerId: userId,
      recipientIds,
      canShowAdvancedTicksForMessage,
    });

    return {
      items,
      meta: {
        limit,
        nextCursor,
      },
    };
  }
}
