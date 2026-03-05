import { RateLimitService } from 'src/common/services/rate-limit.service';
import { UserAuthPasswordService } from 'src/users/features/credentials/user-auth-password.service';
import { PasswordLoggingService } from './password-logging.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
export declare class ResetPasswordService {
    private readonly rateLimitService;
    private readonly userAuthPasswordService;
    private readonly passwordLoggingService;
    private readonly sessionRevocationService;
    private readonly logger;
    constructor(rateLimitService: RateLimitService, userAuthPasswordService: UserAuthPasswordService, passwordLoggingService: PasswordLoggingService, sessionRevocationService: SessionRevocationService);
    execute(token: string, password: string): Promise<{
        message: string;
    }>;
}
