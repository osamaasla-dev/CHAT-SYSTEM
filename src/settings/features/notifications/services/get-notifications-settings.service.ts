import { BadRequestException, Injectable } from '@nestjs/common';
import type { NotificationSettings } from '@prisma/client';
import { NotificationsSettingsService } from '../notifications-settings.service';
@Injectable()
export class GetNotificationsSettingsService {
  constructor(
    private readonly notificationsSettingsService: NotificationsSettingsService,
  ) {}

  async execute(userId: string): Promise<NotificationSettings> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    return this.notificationsSettingsService.ensureSettingsForUser(
      normalizedUserId,
    );
  }
}
