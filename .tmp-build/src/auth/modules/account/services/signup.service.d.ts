import { MailService } from 'src/mail/mail.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { AccountLoggingService } from './account-logging.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
export declare class SignupService {
    private readonly userAuthEmailService;
    private readonly userAuthAccountService;
    private readonly mailService;
    private readonly rateLimitService;
    private readonly accountLoggingService;
    private readonly logger;
    constructor(userAuthEmailService: UserAuthEmailService, userAuthAccountService: UserAuthAccountService, mailService: MailService, rateLimitService: RateLimitService, accountLoggingService: AccountLoggingService);
    execute(params: {
        name: string;
        email: string;
        password: string;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        role: import("@prisma/client").$Enums.UserRole;
    }>;
}
