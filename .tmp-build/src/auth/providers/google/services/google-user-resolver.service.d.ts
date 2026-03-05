import { UsersService } from 'src/users/users.service';
import { Prisma, User } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
import { GoogleUserStatusService } from './google-user-status.service';
import { GoogleProviderRecordService } from './google-provider-record.service';
import { GoogleUserCreationService } from './google-user-creation.service';
import { AuthProviderRepository } from '../repository/auth-provider.repository';
export declare class GoogleUserResolverService {
    private readonly authProviderRepository;
    private readonly usersService;
    private readonly userAuthEmailService;
    private readonly userAuthAccountService;
    private readonly googleUserStatusService;
    private readonly googleProviderRecordService;
    private readonly googleUserCreationService;
    private readonly logger;
    constructor(authProviderRepository: AuthProviderRepository, usersService: UsersService, userAuthEmailService: UserAuthEmailService, userAuthAccountService: UserAuthAccountService, googleUserStatusService: GoogleUserStatusService, googleProviderRecordService: GoogleProviderRecordService, googleUserCreationService: GoogleUserCreationService);
    resolveUser(profile: GoogleUserInfo, tx: Prisma.TransactionClient): Promise<User>;
}
