import { Prisma, User } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import { NotificationsSettingsService } from 'src/settings/features/notifications/notifications-settings.service';
export declare class GoogleUserCreationService {
    private readonly userAuthAccountService;
    private readonly privacyService;
    private readonly notificationsSettingsService;
    private readonly logger;
    constructor(userAuthAccountService: UserAuthAccountService, privacyService: PrivacyService, notificationsSettingsService: NotificationsSettingsService);
    createUserFromGoogleProfile(profile: GoogleUserInfo, tx: Prisma.TransactionClient): Promise<User>;
}
