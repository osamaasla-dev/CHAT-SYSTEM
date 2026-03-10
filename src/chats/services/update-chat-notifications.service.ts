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
export class UpdateChatNotificationsService {
  private readonly logger = new Logger(UpdateChatNotificationsService.name);

  constructor(
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(
    userId: string,
    chatId: string,
    mute: boolean,
    muteUntilIso: string | null,
    muteForever = false,
  ): Promise<void> {
    const normalizedChatId = chatId.trim();
    if (normalizedChatId.length === 0) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    let normalizedMuteUntil: Date | null = null;

    // If we are unmuting, always clear mute flags and skip time validation.
    if (!mute) {
      normalizedMuteUntil = null;
    } else if (muteForever) {
      normalizedMuteUntil = null;
    } else {
      if (!muteUntilIso) {
        this.logger.warn(
          `MuteChatNotificationsService: muteUntil is required when mute=true and muteForever=false for user ${userId} and chat ${normalizedChatId}`,
        );
        throw new BadRequestException('MUTE_UNTIL_REQUIRED');
      }

      const parsed = new Date(muteUntilIso);

      if (Number.isNaN(parsed.getTime())) {
        this.logger.warn(
          `MuteChatNotificationsService: invalid muteUntil format for user ${userId} and chat ${normalizedChatId}: ${muteUntilIso}`,
        );
        throw new BadRequestException('INVALID_MUTE_UNTIL');
      }

      const now = new Date();

      if (parsed <= now) {
        this.logger.warn(
          `MuteChatNotificationsService: muteUntil is in the past for user ${userId} and chat ${normalizedChatId}: ${muteUntilIso}`,
        );
        throw new BadRequestException('MUTE_UNTIL_IN_PAST');
      }

      normalizedMuteUntil = parsed;
    }

    const notificationsMuted = mute;

    this.logger.log(
      `${mute ? 'Muting' : 'Unmuting'} chat notifications for chat ${normalizedChatId} and user ${userId} started (muteUntil=${normalizedMuteUntil?.toISOString() ?? 'null'}, muteForever=${muteForever})`,
    );

    const { keyPrefix, limit, windowSeconds } = CHAT_RATE_LIMITS.muteChat;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `chats:mute userId=${userId} chatId=${normalizedChatId}`,
    });

    try {
      await this.chatParticipantRepository.update(
        {
          chatId_userId: {
            chatId: normalizedChatId,
            userId,
          },
        },
        {
          notificationsMuted,
          muteUntil: normalizedMuteUntil,
        },
      );

      this.logger.log(
        `${mute ? 'Muting' : 'Unmuting'} chat notifications for chat ${normalizedChatId} and user ${userId} success`,
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        this.logger.warn(
          `UpdateMuteChatNotificationsService: participant not found for chat ${normalizedChatId} and user ${userId}`,
        );
        throw new NotFoundException('CHAT_NOT_FOUND');
      }

      this.logger.error(
        `Failed to update mute state for chat ${normalizedChatId} and user ${userId}`,
        error,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
