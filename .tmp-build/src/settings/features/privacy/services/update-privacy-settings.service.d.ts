import { PrivacySettingsRepository } from '../repositories/privacy-settings.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { UpdatePrivacySettingsInput } from '../types/privacy-settings.types';
import { PrivacyService } from '../privacy.service';
export declare class UpdatePrivacySettingsService {
    private readonly privacySettingsRepository;
    private readonly rateLimitService;
    private readonly privacyService;
    private readonly logger;
    constructor(privacySettingsRepository: PrivacySettingsRepository, rateLimitService: RateLimitService, privacyService: PrivacyService);
    execute(userId: string, input: UpdatePrivacySettingsInput): Promise<void>;
}
