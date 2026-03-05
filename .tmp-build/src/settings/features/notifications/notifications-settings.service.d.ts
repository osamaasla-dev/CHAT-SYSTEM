import type { NotificationSettings, Prisma } from '@prisma/client';
import { NotificationsSettingsRepository } from './repositories/notifications-settings.repository';
export declare class NotificationsSettingsService {
    private readonly notificationsSettingsRepository;
    private readonly logger;
    constructor(notificationsSettingsRepository: NotificationsSettingsRepository);
    create(data: Prisma.NotificationSettingsUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<NotificationSettings>;
    ensureSettingsForUser(userId: string, tx?: Prisma.TransactionClient): Promise<NotificationSettings>;
}
