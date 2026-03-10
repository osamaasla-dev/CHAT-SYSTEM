import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MESSAGE_DELETE_WINDOW_MS } from '../constants/message.constants';
import { MESSAGE_RATE_LIMITS } from '../constants/rate-limit.constants';
import { MessageRepository } from '../repositories/message.repository';
import type { DeleteMessageResult } from '../types/delete-message.types';
import type { MessageDeletedRealtimeUpdate } from '../types/message-realtime.types';
import { MessageRealtimeEventsService } from './shared/message-realtime-events.service';

@Injectable()
export class DeleteMessageService {
  private readonly logger = new Logger(DeleteMessageService.name);

  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly rateLimitService: RateLimitService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
  ) {}

  async execute(params: {
    messageId: string;
    userId: string;
  }): Promise<DeleteMessageResult> {
    const messageId = params.messageId.trim();
    const { userId } = params;

    if (!messageId) {
      throw new BadRequestException('INVALID_MESSAGE_ID');
    }

    const { keyPrefix, limit, windowSeconds } =
      MESSAGE_RATE_LIMITS.deleteMessage;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `messages:delete userId=${userId} messageId=${messageId}`,
    });

    const message = await this.messageRepository.findById(messageId);

    if (!message) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    await this.chatAccessService.getChatWithParticipantsForUser(
      message.chatId,
      userId,
    );

    if (message.senderId !== userId) {
      throw new BadRequestException('MESSAGE_DELETE_NOT_ALLOWED');
    }

    if (message.deletedAt) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    const now = new Date();
    const deleteWindowEndsAt = new Date(
      message.createdAt.getTime() + MESSAGE_DELETE_WINDOW_MS,
    );

    if (now > deleteWindowEndsAt) {
      throw new BadRequestException('MESSAGE_DELETE_WINDOW_EXPIRED');
    }

    const didDelete = await this.messageRepository.softDeleteByIdIfNotDeleted(
      messageId,
      now,
    );

    if (!didDelete) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    const participantIds = await this.chatAccessService.getActiveParticipantIds(
      message.chatId,
    );

    const realtimeUpdates: MessageDeletedRealtimeUpdate[] = participantIds.map(
      (participantId) => ({
        targetUserId: participantId,
        chatId: message.chatId,
        messageId,
        deletedAt: now.toISOString(),
      }),
    );

    this.messageRealtimeEventsService.emitMessageDeleted(realtimeUpdates);

    this.logger.log(
      `Message ${messageId} soft-deleted by user ${userId} in chat ${message.chatId}`,
    );

    return {
      messageId,
      chatId: message.chatId,
      deletedAt: now.toISOString(),
    };
  }
}
