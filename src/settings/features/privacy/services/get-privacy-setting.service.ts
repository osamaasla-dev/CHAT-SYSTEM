import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { PrivacySettings } from '@prisma/client';
import { PrivacyService } from '../privacy.service';

@Injectable()
export class GetPrivacySettingService {
  private readonly logger = new Logger(GetPrivacySettingService.name);

  constructor(private readonly privacyService: PrivacyService) {}

  async execute(userId: string): Promise<PrivacySettings> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    this.logger.log(
      `Fetching privacy settings for user ${normalizedUserId} started`,
    );

    const settings =
      await this.privacyService.ensureSettingsForUser(normalizedUserId);

    return settings;
  }
}
