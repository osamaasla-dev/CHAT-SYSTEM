import { Prisma } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { AuthProviderRepository } from '../repository/auth-provider.repository';
export declare class GoogleProviderRecordService {
    private readonly authProviderRepository;
    private readonly logger;
    constructor(authProviderRepository: AuthProviderRepository);
    touchProviderRecord(profile: GoogleUserInfo, tx: Prisma.TransactionClient): Promise<void>;
    createProviderRecord(userId: string, profile: GoogleUserInfo, tx: Prisma.TransactionClient): Promise<void>;
}
