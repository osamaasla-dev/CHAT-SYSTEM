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
import { NotificationReadSyncService } from 'src/notifications/services/notification-read-sync.service';
import { NotificationRealtimeEventsService } from 'src/notifications/services/notification-realtime-events.service';

@Injectable()
export class ClearChatService {
  private readonly logger = new Logger(ClearChatService.name);

  constructor(
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly rateLimitService: RateLimitService,
    private readonly notificationReadSyncService: NotificationReadSyncService,
    private readonly notificationRealtimeEventsService: NotificationRealtimeEventsService,
  ) {}

  /**
   * Clear chat history for the given user by setting ChatParticipant.clearChatAt.
   * Messages older than this timestamp should be treated as cleared for this user.
   */
  async execute(userId: string, chatId: string): Promise<void> {
    const normalizedChatId = chatId.trim();
    if (normalizedChatId.length === 0) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    this.logger.log(
      `Clearing chat ${normalizedChatId} for user ${userId} started`,
    );

    const { keyPrefix, limit, windowSeconds } = CHAT_RATE_LIMITS.clearChat;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `chats:clear userId=${userId} chatId=${normalizedChatId}`,
    });

    try {
      const clearedAt = new Date();
      const notificationsMarkedAsReadCount =
        await this.chatParticipantRepository.withTransaction(async (tx) => {
          await this.chatParticipantRepository.update(
            {
              chatId_userId: {
                chatId: normalizedChatId,
                userId,
              },
            },
            {
              clearChatAt: clearedAt,
              unreadCount: 0,
              lastReadAt: clearedAt,
            },
            tx,
          );

          return this.notificationReadSyncService.markChatMessageNotificationsRead(
            {
              userId,
              chatId: normalizedChatId,
              readAt: clearedAt,
              tx,
            },
          );
        });

      if (notificationsMarkedAsReadCount > 0) {
        const unreadNotificationsCount =
          await this.notificationReadSyncService.getUnreadCount(userId);
        this.notificationRealtimeEventsService.emitUnreadCountUpdated({
          userId,
          unreadCount: unreadNotificationsCount,
        });
      }

      this.logger.log(
        `Clearing chat ${normalizedChatId} for user ${userId} success notificationsMarkedAsRead=${notificationsMarkedAsReadCount}`,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        this.logger.warn(
          `ClearChatService: participant not found for chat ${normalizedChatId} and user ${userId}`,
        );
        throw new NotFoundException('CHAT_NOT_FOUND');
      }

      const errorMessage = error instanceof Error ? error.message : 'FAILED';
      this.logger.error(
        `Failed to clear chat ${normalizedChatId} for user ${userId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
