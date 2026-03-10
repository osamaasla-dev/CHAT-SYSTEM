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
export class DeleteChatService {
  private readonly logger = new Logger(DeleteChatService.name);

  constructor(
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly rateLimitService: RateLimitService,
    private readonly notificationReadSyncService: NotificationReadSyncService,
    private readonly notificationRealtimeEventsService: NotificationRealtimeEventsService,
  ) {}

  /**
   * Soft delete a chat for the given user by setting ChatParticipant.deletedAt.
   */
  async execute(userId: string, chatId: string): Promise<void> {
    const normalizedChatId = chatId.trim();
    if (normalizedChatId.length === 0) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    this.logger.log(
      `Deleting chat ${normalizedChatId} for user ${userId} started`,
    );

    const { keyPrefix, limit, windowSeconds } = CHAT_RATE_LIMITS.deleteChat;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `chats:delete userId=${userId} chatId=${normalizedChatId}`,
    });

    try {
      const deletedAt = new Date();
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
              deletedAt,
              unreadCount: 0,
              lastReadAt: deletedAt,
            },
            tx,
          );

          return this.notificationReadSyncService.markChatMessageNotificationsRead(
            {
              userId,
              chatId: normalizedChatId,
              readAt: deletedAt,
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
        `Deleting chat ${normalizedChatId} for user ${userId} success notificationsMarkedAsRead=${notificationsMarkedAsReadCount}`,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        this.logger.warn(
          `DeleteChatService: participant not found for chat ${normalizedChatId} and user ${userId}`,
        );
        throw new NotFoundException('CHAT_NOT_FOUND');
      }

      const errorMessage = error instanceof Error ? error.message : 'FAILED';
      this.logger.error(
        `Failed to soft delete chat ${normalizedChatId} for user ${userId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
