import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MESSAGE_RATE_LIMITS } from '../constants/rate-limit.constants';
import { MESSAGE_EDIT_WINDOW_MS } from '../constants/message.constants';
import { MessageRepository } from '../repositories/message.repository';
import type { EditMessageResult } from '../types/edit-message.types';
import type { MessageEditedRealtimeUpdate } from '../types/message-realtime.types';
import { MessageRealtimeEventsService } from './shared/message-realtime-events.service';

type ChatWithParticipants = Awaited<
  ReturnType<ChatAccessService['getChatWithParticipants']>
>;

@Injectable()
export class EditMessageService {
  private readonly logger = new Logger(EditMessageService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly blocksService: BlocksService,
    private readonly rateLimitService: RateLimitService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
  ) {}

  async execute(params: {
    messageId: string;
    userId: string;
    content: string;
  }): Promise<EditMessageResult> {
    const messageId = params.messageId.trim();
    const { userId } = params;
    const content = params.content.trim();

    if (!messageId) {
      throw new BadRequestException('INVALID_MESSAGE_ID');
    }

    if (!content) {
      throw new BadRequestException('EMPTY_MESSAGE_CONTENT');
    }

    const { keyPrefix, limit, windowSeconds } = MESSAGE_RATE_LIMITS.editMessage;
    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `messages:edit userId=${userId} messageId=${messageId}`,
    });

    const message = await this.messageRepository.findById(messageId);

    if (!message) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      message.chatId,
      userId,
    );

    if (message.senderId !== userId) {
      throw new BadRequestException('MESSAGE_EDIT_NOT_ALLOWED');
    }

    if (message.deletedAt) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    const now = new Date();
    const editWindowEndsAt = new Date(
      message.createdAt.getTime() + MESSAGE_EDIT_WINDOW_MS,
    );

    if (now > editWindowEndsAt) {
      throw new BadRequestException('MESSAGE_EDIT_WINDOW_EXPIRED');
    }

    if (message.content === content) {
      throw new BadRequestException('MESSAGE_CONTENT_UNCHANGED');
    }

    await this.ensureNoPrivateBlock(chat, userId);

    const editedAt = now;
    const didUpdate =
      await this.messageRepository.updateContentByIdIfNotDeleted(
        messageId,
        content,
        editedAt,
      );

    if (!didUpdate) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    const realtimeUpdates: MessageEditedRealtimeUpdate[] =
      chat.participants.map((participant) => ({
        targetUserId: participant.userId,
        chatId: message.chatId,
        messageId,
        content,
        editedAt: editedAt.toISOString(),
      }));

    this.messageRealtimeEventsService.emitMessageEdited(realtimeUpdates);

    this.logger.log(
      `Message ${messageId} edited by user ${userId} in chat ${message.chatId}`,
    );

    return {
      messageId,
      chatId: message.chatId,
      content,
      editedAt: editedAt.toISOString(),
    };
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
