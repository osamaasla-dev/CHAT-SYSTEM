import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ChatParticipantRepository } from '../repositories/chat-participant.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { CHAT_RATE_LIMITS } from '../constants/rate-limit.constants';

@Injectable()
export class DeleteChatService {
  private readonly logger = new Logger(DeleteChatService.name);

  constructor(
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  /**
   * Soft delete a chat for the given user by setting ChatParticipant.deletedAt.
   */
  async execute(userId: string, chatId: string): Promise<void> {
    this.logger.log(`Deleting chat ${chatId} for user ${userId} started`);

    const { keyPrefix, limit, windowSeconds } = CHAT_RATE_LIMITS.deleteChat;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `chats:delete userId=${userId} chatId=${chatId}`,
    });

    try {
      const participant = await this.chatParticipantRepository.update(
        {
          chatId_userId: {
            chatId,
            userId,
          },
        },
        {
          deletedAt: new Date(),
        },
      );

      if (!participant) {
        this.logger.warn(
          `DeleteChatService: participant not found for chat ${chatId} and user ${userId}`,
        );
        throw new BadRequestException('CHAT_NOT_FOUND');
      }

      this.logger.log(`Deleting chat ${chatId} for user ${userId} success`);
    } catch (error) {
      this.logger.error(
        `Failed to soft delete chat ${chatId} for user ${userId}`,
        error,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
