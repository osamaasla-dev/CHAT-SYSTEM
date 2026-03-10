import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PrivacySettings } from '@prisma/client';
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
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    const existing = await this.privacySettingsRepository.findByUserId(
      normalizedUserId,
      tx,
    );
    if (existing) {
      return existing;
    }

    this.logger.log(`Creating privacy settings for user ${normalizedUserId}`);

    try {
      return await this.create(
        {
          userId: normalizedUserId,
        },
        tx,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const concurrentSettings =
          await this.privacySettingsRepository.findByUserId(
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

  async ensureSettingsForUsers(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Map<string, PrivacySettings>> {
    const uniqueUserIds = [...new Set(userIds.map((id) => id.trim()))].filter(
      Boolean,
    );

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
