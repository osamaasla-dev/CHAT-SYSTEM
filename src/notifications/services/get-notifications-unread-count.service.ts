import { Injectable } from '@nestjs/common';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { NOTIFICATION_RATE_LIMITS } from '../constants/rate-limit.constants';
import { NotificationRepository } from '../repositories/notification.repository';
import type { NotificationUnreadCountResult } from '../types/notification.types';

@Injectable()
export class GetNotificationsUnreadCountService {
  constructor(
    private readonly rateLimitService: RateLimitService,
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async execute(userId: string): Promise<NotificationUnreadCountResult> {
    const { keyPrefix, limit, windowSeconds } =
      NOTIFICATION_RATE_LIMITS.getUnreadCount;
    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `notifications:unread-count userId=${userId}`,
    });

    const unreadCount =
      await this.notificationRepository.countUnreadByUser(userId);

    return { unreadCount };
  }
}
