import { UsersService } from 'src/users/users.service';
import { EmailLoggingService } from './email-logging.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MailService } from 'src/mail/mail.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
export declare class ChangeEmailService {
    private readonly usersService;
    private readonly userAuthEmailService;
    private readonly emailLoggingService;
    private readonly rateLimitService;
    private readonly mailService;
    private readonly logger;
    constructor(usersService: UsersService, userAuthEmailService: UserAuthEmailService, emailLoggingService: EmailLoggingService, rateLimitService: RateLimitService, mailService: MailService);
    execute(params: {
        userId: string;
        newEmail: string;
    }): Promise<void>;
}
