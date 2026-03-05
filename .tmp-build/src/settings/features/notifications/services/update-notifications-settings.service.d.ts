import { RateLimitService } from 'src/common/services/rate-limit.service';
import { NotificationsSettingsRepository } from '../repositories/notifications-settings.repository';
import { UpdateNotificationsSettingsInput } from '../types/notifications-settings.types';
import { NotificationsSettingsService } from '../notifications-settings.service';
export declare class UpdateNotificationsSettingsService {
    private readonly notificationsSettingsRepository;
    private readonly rateLimitService;
    private readonly notificationsSettingsService;
    private readonly logger;
    constructor(notificationsSettingsRepository: NotificationsSettingsRepository, rateLimitService: RateLimitService, notificationsSettingsService: NotificationsSettingsService);
    execute(userId: string, input: UpdateNotificationsSettingsInput): Promise<void>;
}
