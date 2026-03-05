import { PrivacyLevel } from '@prisma/client';
export declare class UpdatePrivacySettingsDto {
    presenceVisibility: boolean;
    readReceiptsVisibility: boolean;
    avatarVisibility: PrivacyLevel;
    usernameSearch: PrivacyLevel;
    allowDirectMessages: PrivacyLevel;
}
