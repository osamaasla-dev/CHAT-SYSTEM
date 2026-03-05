import { RateLimitService } from 'src/common/services/rate-limit.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { MailService } from 'src/mail/mail.service';
import { UserAuthPasswordService } from 'src/users/features/credentials/user-auth-password.service';
import { PasswordLoggingService } from './password-logging.service';
export declare class RequestPasswordResetService {
    private readonly rateLimitService;
    private readonly userAuthEmailService;
    private readonly userAuthPasswordService;
    private readonly mailService;
    private readonly passwordLoggingService;
    private readonly logger;
    constructor(rateLimitService: RateLimitService, userAuthEmailService: UserAuthEmailService, userAuthPasswordService: UserAuthPasswordService, mailService: MailService, passwordLoggingService: PasswordLoggingService);
    execute(email: string): Promise<{
        message: string;
    }>;
}
