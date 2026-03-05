import type { PrivacySettings } from '@prisma/client';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { UpdatePrivacySettingsDto } from './dto/update-privacy-settings.dto';
import { UpdatePrivacySettingsService } from './services/update-privacy-settings.service';
import { GetPrivacySettingService } from './services/get-privacy-setting.service';
export declare class PrivacyController {
    private readonly updatePrivacySettingsService;
    private readonly getPrivacySettingService;
    constructor(updatePrivacySettingsService: UpdatePrivacySettingsService, getPrivacySettingService: GetPrivacySettingService);
    getPrivacySettings(user: CurrentUserType): Promise<PrivacySettings>;
    updatePrivacySettings(user: CurrentUserType, body: UpdatePrivacySettingsDto): Promise<void>;
}
