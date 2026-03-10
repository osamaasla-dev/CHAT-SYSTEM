import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { Prisma, PrivacyLevel } from '@prisma/client';
import { PrivacySettingsRepository } from '../repositories/privacy-settings.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { UPDATE_PRIVACY_SETTINGS_RATE_LIMITS } from '../constants/rate-limit.constants';
import { UpdatePrivacySettingsInput } from '../types/privacy-settings.types';
import { PrivacyService } from '../privacy.service';

@Injectable()
export class UpdatePrivacySettingsService {
  private readonly logger = new Logger(UpdatePrivacySettingsService.name);

  constructor(
    private readonly privacySettingsRepository: PrivacySettingsRepository,
    private readonly rateLimitService: RateLimitService,
    private readonly privacyService: PrivacyService,
  ) {}

  async execute(
    userId: string,
    input: UpdatePrivacySettingsInput,
  ): Promise<void> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    this.logger.log(
      `Updating privacy settings for user ${normalizedUserId} started`,
    );
    const { keyPrefix, limit, windowSeconds } =
      UPDATE_PRIVACY_SETTINGS_RATE_LIMITS.updatePrivacySettings;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedUserId,
      limit,
      windowSeconds,
      logContext: `privacy:update userId=${normalizedUserId}`,
    });

    const userPrivacy =
      await this.privacyService.ensureSettingsForUser(normalizedUserId);

    const definedEntries = Object.entries(input).filter(
      ([, value]) => value !== undefined,
    ) as [
      keyof UpdatePrivacySettingsInput,
      UpdatePrivacySettingsInput[keyof UpdatePrivacySettingsInput],
    ][];

    if (definedEntries.length === 0) {
      throw new BadRequestException('NO_CHANGES_PROVIDED');
    }

    if (definedEntries.length > 1) {
      throw new BadRequestException('ONLY_ONE_FIELD_ALLOWED');
    }

    const [field, value] = definedEntries[0];
    const updateData: Prisma.PrivacySettingsUpdateInput = {};

    switch (field) {
      case 'presenceVisibility':
        updateData.presenceVisibility = value as boolean;
        break;
      case 'readReceiptsVisibility': {
        const nextValue = value as boolean;
        updateData.readReceiptsVisibility = nextValue;

        if (nextValue !== userPrivacy.readReceiptsVisibility) {
          updateData.readReceiptsVisibilityUpdatedAt = new Date();
        }
        break;
      }
      case 'avatarVisibility':
        updateData.avatarVisibility = value as PrivacyLevel;
        break;
      case 'usernameSearch':
        updateData.usernameSearch = value as PrivacyLevel;
        break;
      case 'allowDirectMessages':
        updateData.allowDirectMessages = value as PrivacyLevel;
        break;
      default:
        throw new BadRequestException('INVALID_PRIVACY_FIELD');
    }

    try {
      this.logger.log(`Updating privacy settings for user ${normalizedUserId}`);
      await this.privacySettingsRepository.update(
        { userId: userPrivacy.userId },
        updateData,
      );

      this.logger.log(
        `Privacy settings updated for user ${normalizedUserId} successfully`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Failed to update privacy settings for ${normalizedUserId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
