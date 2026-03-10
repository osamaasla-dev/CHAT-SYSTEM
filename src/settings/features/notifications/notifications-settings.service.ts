import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { NotificationSettings } from '@prisma/client';
import { NotificationsSettingsRepository } from './repositories/notifications-settings.repository';

@Injectable()
export class NotificationsSettingsService {
  private readonly logger = new Logger(NotificationsSettingsService.name);

  constructor(
    private readonly notificationsSettingsRepository: NotificationsSettingsRepository,
  ) {}

  create(
    data: Prisma.NotificationSettingsUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationSettings> {
    return this.notificationsSettingsRepository.create(data, tx);
  }

  async ensureSettingsForUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationSettings> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    const existing = await this.notificationsSettingsRepository.findByUserId(
      normalizedUserId,
      tx,
    );
    if (existing) {
      return existing;
    }

    this.logger.log(
      `Creating notification settings for user ${normalizedUserId}`,
    );

    try {
      return await this.create({ userId: normalizedUserId }, tx);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const concurrentSettings =
          await this.notificationsSettingsRepository.findByUserId(
            normalizedUserId,
            tx,
          );
        if (concurrentSettings) {
          return concurrentSettings;
        }
      }

      throw error;
    }
  }

  async getMessageNotificationsEnabledMap(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Map<string, boolean>> {
    const normalizedUserIds = [
      ...new Set(userIds.map((id) => id.trim())),
    ].filter(Boolean);

    if (normalizedUserIds.length === 0) {
      return new Map();
    }

    const rows = await this.notificationsSettingsRepository.findByUserIds(
      normalizedUserIds,
      tx,
    );

    const map = new Map<string, boolean>();
    for (const userId of normalizedUserIds) {
      map.set(userId, true);
    }

    for (const row of rows) {
      map.set(row.userId, row.messageNotifications);
    }

    return map;
  }
}
