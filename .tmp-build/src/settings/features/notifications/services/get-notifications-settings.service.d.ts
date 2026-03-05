import { NotificationsSettingsRepository } from '../repositories/notifications-settings.repository';
import type { NotificationSettings } from '@prisma/client';
export declare class GetNotificationsSettingsService {
    private readonly notificationsSettingsRepository;
    constructor(notificationsSettingsRepository: NotificationsSettingsRepository);
    execute(userId: string): Promise<NotificationSettings>;
}
