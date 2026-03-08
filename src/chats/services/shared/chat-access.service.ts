import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { ChatRepository } from '../../repositories/chat.repository';
import { ChatParticipantRepository } from '../../repositories/chat-participant.repository';

type ChatWithParticipants = Prisma.ChatGetPayload<{
  include: {
    participants: true;
  };
}>;

@Injectable()
export class ChatAccessService {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly chatParticipantRepository: ChatParticipantRepository,
  ) {}

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.chatRepository.withTransaction(operation);
  }

  async getChatWithParticipants(
    chatId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatWithParticipants> {
    const chat = await this.chatRepository.findByIdWithParticipants(chatId, tx);

    if (!chat) {
      throw new BadRequestException('CHAT_NOT_FOUND');
    }

    return chat;
  }

  async getChatWithParticipantsForUser(
    chatId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatWithParticipants> {
    const chat = await this.chatRepository.findByIdWithParticipantsForUser(
      chatId,
      userId,
      tx,
    );

    if (!chat) {
      throw new BadRequestException('NOT_CHAT_PARTICIPANT');
    }

    return chat;
  }

  async getChatWithAllParticipantsForUser(
    chatId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatWithParticipants> {
    const chat = await this.chatRepository.findByIdWithAllParticipantsForUser(
      chatId,
      userId,
      tx,
    );

    if (!chat) {
      throw new BadRequestException('NOT_CHAT_PARTICIPANT');
    }

    return chat;
  }

  async getActiveParticipantIds(
    chatId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<string[]> {
    const chat = await this.getChatWithParticipants(chatId, tx);
    return chat.participants.map((item) => item.userId);
  }

  async touchLastMessageAt(
    chatId: string,
    lastMessageAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    await this.chatRepository.updateLastMessageAt(chatId, lastMessageAt, tx);
  }

  async restoreDeletedParticipants(
    chatId: string,
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    await this.chatParticipantRepository.restoreDeletedParticipants(
      chatId,
      userIds,
      tx,
    );
  }

  async incrementUnreadCountForParticipants(
    chatId: string,
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    await this.chatParticipantRepository.incrementUnreadCountForUsers(
      chatId,
      userIds,
      tx,
    );
  }

  async markChatReadForUser(
    chatId: string,
    userId: string,
    readAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    await this.chatParticipantRepository.update(
      {
        chatId_userId: {
          chatId,
          userId,
        },
      },
      {
        unreadCount: 0,
        lastReadAt: readAt,
      },
      tx,
    );
  }
}
