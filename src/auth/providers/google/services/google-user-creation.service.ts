import { Injectable, Logger } from '@nestjs/common';
import { Prisma, User, UserStatus } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import { NotificationsSettingsService } from 'src/settings/features/notifications/notifications-settings.service';

@Injectable()
export class GoogleUserCreationService {
  private readonly logger = new Logger(GoogleUserCreationService.name);

  constructor(
    private readonly userAuthAccountService: UserAuthAccountService,
    private readonly privacyService: PrivacyService,
    private readonly notificationsSettingsService: NotificationsSettingsService,
  ) {}

  async createUserFromGoogleProfile(
    profile: GoogleUserInfo,
    tx: Prisma.TransactionClient,
  ): Promise<User> {
    this.logger.log('creating user from Google profile');

    const name =
      profile.name ||
      [profile.given_name, profile.family_name].filter(Boolean).join(' ') ||
      'Google User';

    const username =
      await this.userAuthAccountService.generateUniqueUsername(name);

    const newUser = await this.userAuthAccountService.createUser(
      {
        name,
        username,
        email: profile.email,
        password: null,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
        avatarMediaId: null,
      },
      tx,
    );

    await this.privacyService.ensureSettingsForUser(newUser.id, tx);
    await this.notificationsSettingsService.ensureSettingsForUser(
      newUser.id,
      tx,
    );

    return newUser;
  }
}
