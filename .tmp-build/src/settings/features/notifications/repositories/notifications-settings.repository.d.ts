import { Prisma, NotificationSettings } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class NotificationsSettingsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    update(where: Prisma.NotificationSettingsWhereUniqueInput, data: Prisma.NotificationSettingsUpdateInput, tx?: Prisma.TransactionClient): Promise<NotificationSettings>;
    create(data: Prisma.NotificationSettingsUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<NotificationSettings>;
    findByUserId(userId: string, tx?: Prisma.TransactionClient): Promise<NotificationSettings | null>;
}
