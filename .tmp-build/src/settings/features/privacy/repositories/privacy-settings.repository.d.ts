import { Prisma, PrivacySettings } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class PrivacySettingsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    update(where: Prisma.PrivacySettingsWhereUniqueInput, data: Prisma.PrivacySettingsUpdateInput, tx?: Prisma.TransactionClient): Promise<PrivacySettings>;
    create(data: Prisma.PrivacySettingsUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<PrivacySettings>;
    findByUserId(userId: string, tx?: Prisma.TransactionClient): Promise<PrivacySettings | null>;
}
