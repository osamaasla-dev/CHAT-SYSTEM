import { Injectable, Logger } from '@nestjs/common';
import type { Prisma, PrivacySettings } from '@prisma/client';
import { PrivacySettingsRepository } from './repositories/privacy-settings.repository';

@Injectable()
export class PrivacyService {
  private readonly logger = new Logger(PrivacyService.name);

  constructor(
    private readonly privacySettingsRepository: PrivacySettingsRepository,
  ) {}

  create(
    data: Prisma.PrivacySettingsUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<PrivacySettings> {
    return this.privacySettingsRepository.create(data, tx);
  }

  async ensureSettingsForUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<PrivacySettings> {
    const existing = await this.privacySettingsRepository.findByUserId(
      userId,
      tx,
    );
    if (existing) {
      return existing;
    }

    this.logger.log(`Creating privacy settings for user ${userId}`);
    return this.create(
      {
        userId,
      },
      tx,
    );
  }

  async ensureSettingsForUsers(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Map<string, PrivacySettings>> {
    const uniqueUserIds = [...new Set(userIds)].filter(Boolean);

    if (uniqueUserIds.length === 0) {
      return new Map();
    }

    const existingSettings =
      await this.privacySettingsRepository.findManyByUserIds(uniqueUserIds, tx);
    const settingsByUserId = new Map(
      existingSettings.map((settings) => [settings.userId, settings]),
    );

    const missingUserIds = uniqueUserIds.filter(
      (userId) => !settingsByUserId.has(userId),
    );

    if (missingUserIds.length > 0) {
      const createdSettings = await Promise.all(
        missingUserIds.map((userId) =>
          this.create(
            {
              userId,
            },
            tx,
          ),
        ),
      );

      for (const settings of createdSettings) {
        settingsByUserId.set(settings.userId, settings);
      }
    }

    return settingsByUserId;
  }

  async isPresenceHidden(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    const settings = await this.ensureSettingsForUser(userId, tx);
    return !settings.presenceVisibility;
  }
}
