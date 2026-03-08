import { Injectable } from '@nestjs/common';
import type { MessageContentType, Prisma } from '@prisma/client';
import {
  MessageRepository,
  type ChatListMessageFilter,
} from '../../repositories/message.repository';
import type { MessageTickState } from '../../types/message-realtime.types';
import { GetChatMessagesPresentationService } from '../get-chat-messages/get-chat-messages-presentation.service';
import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';

export interface ChatListLastMessageSummary {
  id: string;
  senderId: string;
  content: string | null;
  contentType: MessageContentType;
  createdAt: string;
  isDeleted: boolean;
  ticks: MessageTickState;
}

export interface ChatListMessageSummaryResult {
  lastMessage: ChatListLastMessageSummary | null;
}

export interface ChatListMessageSummaryInput {
  chatId: string;
  recipientIds: string[];
  clearChatAt: Date | null;
}

@Injectable()
export class GetChatListMessageSummaryService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReceiptVisibilityService: MessageReceiptVisibilityService,
    private readonly getChatMessagesPresentationService: GetChatMessagesPresentationService,
  ) {}

  async executeMany(params: {
    userId: string;
    chats: ChatListMessageSummaryInput[];
    tx?: Prisma.TransactionClient;
  }): Promise<Map<string, ChatListMessageSummaryResult>> {
    const { userId, tx } = params;
    const chats = this.normalizeChats(params.chats);

    if (chats.length === 0) {
      return new Map();
    }

    const chatFilters: ChatListMessageFilter[] = chats.map((chat) => ({
      chatId: chat.chatId,
      clearChatAt: chat.clearChatAt,
    }));

    const [latestMessageIdRows, policies] = await Promise.all([
      this.messageRepository.findLatestMessageIdsForChats(chatFilters, tx),
      this.messageReceiptVisibilityService.getReadReceiptsPolicies(
        [userId, ...chats.flatMap((chat) => chat.recipientIds)],
        tx,
      ),
    ]);

    const latestMessageIds = latestMessageIdRows.map((item) => item.id);
    const latestMessageRows =
      await this.messageRepository.findByIdsWithReceipts(latestMessageIds, tx);

    const latestMessageByChatId = new Map(
      latestMessageRows.map((row) => [row.chatId, row]),
    );
    const senderPolicy = policies.get(userId);

    const results = new Map<string, ChatListMessageSummaryResult>();

    for (const chat of chats) {
      const lastMessageRow = latestMessageByChatId.get(chat.chatId) ?? null;

      if (!lastMessageRow) {
        results.set(chat.chatId, {
          lastMessage: null,
        });
        continue;
      }

      const recipientPolicies = chat.recipientIds
        .map((recipientId) => policies.get(recipientId))
        .filter((policy): policy is NonNullable<typeof policy> =>
          Boolean(policy),
        );

      const [presentedMessage] =
        this.getChatMessagesPresentationService.toItems({
          rows: [lastMessageRow],
          viewerId: userId,
          recipientIds: chat.recipientIds,
          canShowAdvancedTicksForMessage: (messageCreatedAt) => {
            if (!senderPolicy) {
              return false;
            }

            if (recipientPolicies.length !== chat.recipientIds.length) {
              return false;
            }

            return recipientPolicies.every((recipientPolicy) =>
              this.messageReceiptVisibilityService.canShowAdvancedTicksForMessageBetweenPolicies(
                senderPolicy,
                recipientPolicy,
                messageCreatedAt,
              ),
            );
          },
        });

      results.set(chat.chatId, {
        lastMessage: {
          id: lastMessageRow.id,
          senderId: lastMessageRow.senderId,
          content: presentedMessage?.content ?? null,
          contentType: lastMessageRow.contentType,
          createdAt: lastMessageRow.createdAt.toISOString(),
          isDeleted: Boolean(lastMessageRow.deletedAt),
          ticks: presentedMessage?.ticks ?? {
            visibleTicks: 1,
            isBlue: false,
          },
        },
      });
    }

    return results;
  }

  private normalizeChats(
    chats: ChatListMessageSummaryInput[],
  ): ChatListMessageSummaryInput[] {
    const uniqueChats = new Map<string, ChatListMessageSummaryInput>();

    for (const chat of chats) {
      uniqueChats.set(chat.chatId, {
        chatId: chat.chatId,
        clearChatAt: chat.clearChatAt,
        recipientIds: [...new Set(chat.recipientIds)],
      });
    }

    return [...uniqueChats.values()];
  }
}
