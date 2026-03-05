import type { Prisma, PrivacySettings } from '@prisma/client';
import { PrivacySettingsRepository } from './repositories/privacy-settings.repository';
export declare class PrivacyService {
    private readonly privacySettingsRepository;
    private readonly logger;
    constructor(privacySettingsRepository: PrivacySettingsRepository);
    create(data: Prisma.PrivacySettingsUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<PrivacySettings>;
    ensureSettingsForUser(userId: string, tx?: Prisma.TransactionClient): Promise<PrivacySettings>;
    isPresenceHidden(userId: string, tx?: Prisma.TransactionClient): Promise<boolean>;
}
