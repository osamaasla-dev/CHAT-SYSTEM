import type { CurrentUserType } from 'src/auth/types/auth.types';
import { GetNotificationsSettingsService } from './services/get-notifications-settings.service';
import { UpdateNotificationsSettingsService } from './services/update-notifications-settings.service';
import { UpdateNotificationsSettingsDto } from './dto/notifications-settings.dto';
export declare class NotificationsSettingsController {
    private readonly getNotificationsSettingsService;
    private readonly updateNotificationsSettingsService;
    constructor(getNotificationsSettingsService: GetNotificationsSettingsService, updateNotificationsSettingsService: UpdateNotificationsSettingsService);
    getSettings(user: CurrentUserType): Promise<{
        id: string;
        userId: string;
        updatedAt: Date;
        messageNotifications: boolean;
        soundNotifications: boolean;
        notifyOnMentions: boolean;
    }>;
    updateSettings(user: CurrentUserType, body: UpdateNotificationsSettingsDto): Promise<void>;
}
