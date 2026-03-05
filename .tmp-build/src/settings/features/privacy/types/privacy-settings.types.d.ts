import { PrivacyLevel } from '@prisma/client';
export type UpdatePrivacySettingsInput = Partial<{
    presenceVisibility: boolean;
    readReceiptsVisibility: boolean;
    avatarVisibility: PrivacyLevel;
    usernameSearch: PrivacyLevel;
    allowDirectMessages: PrivacyLevel;
}>;
