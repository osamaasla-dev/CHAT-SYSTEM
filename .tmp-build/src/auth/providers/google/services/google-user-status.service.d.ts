import { Prisma, User } from '@prisma/client';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
export declare class GoogleUserStatusService {
    private readonly userAuthEmailService;
    private readonly logger;
    constructor(userAuthEmailService: UserAuthEmailService);
    ensureUserActive(user: User): void;
    ensureUserVerified(user: User, tx: Prisma.TransactionClient): Promise<User>;
}
