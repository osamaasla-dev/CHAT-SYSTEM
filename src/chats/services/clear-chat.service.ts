import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ChatParticipantRepository } from '../repositories/chat-participant.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { CHAT_RATE_LIMITS } from '../constants/rate-limit.constants';

@Injectable()
export class ClearChatService {
  private readonly logger = new Logger(ClearChatService.name);

  constructor(
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  /**
   * Clear chat history for the given user by setting ChatParticipant.clearChatAt.
   * Messages older than this timestamp should be treated as cleared for this user.
   */
  async execute(userId: string, chatId: string): Promise<void> {
    this.logger.log(`Clearing chat ${chatId} for user ${userId} started`);

    const { keyPrefix, limit, windowSeconds } = CHAT_RATE_LIMITS.clearChat;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `chats:clear userId=${userId} chatId=${chatId}`,
    });

    try {
      const clearedAt = new Date();
      await this.chatParticipantRepository.update(
        {
          chatId_userId: {
            chatId,
            userId,
          },
        },
        {
          clearChatAt: clearedAt,
          unreadCount: 0,
          lastReadAt: clearedAt,
        },
      );

      this.logger.log(`Clearing chat ${chatId} for user ${userId} success`);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        this.logger.warn(
          `ClearChatService: participant not found for chat ${chatId} and user ${userId}`,
        );
        throw new NotFoundException('CHAT_NOT_FOUND');
      }

      this.logger.error(
        `Failed to clear chat ${chatId} for user ${userId}`,
        error,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
