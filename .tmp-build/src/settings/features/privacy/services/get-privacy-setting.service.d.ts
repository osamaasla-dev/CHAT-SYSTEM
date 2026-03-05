import type { PrivacySettings } from '@prisma/client';
import { PrivacySettingsRepository } from '../repositories/privacy-settings.repository';
export declare class GetPrivacySettingService {
    private readonly privacySettingsRepository;
    private readonly logger;
    constructor(privacySettingsRepository: PrivacySettingsRepository);
    execute(userId: string): Promise<PrivacySettings>;
}
