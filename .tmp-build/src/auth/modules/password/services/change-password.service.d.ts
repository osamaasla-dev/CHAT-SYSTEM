import { RateLimitService } from 'src/common/services/rate-limit.service';
import { UserAuthPasswordService } from 'src/users/features/credentials/user-auth-password.service';
import { PasswordLoggingService } from './password-logging.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
interface ChangePasswordParams {
    userId: string;
    sessionId: string | null;
    currentPassword: string;
    newPassword: string;
}
export declare class ChangePasswordService {
    private readonly userAuthPasswordService;
    private readonly sessionRevocationService;
    private readonly passwordLoggingService;
    private readonly rateLimitService;
    private readonly logger;
    constructor(userAuthPasswordService: UserAuthPasswordService, sessionRevocationService: SessionRevocationService, passwordLoggingService: PasswordLoggingService, rateLimitService: RateLimitService);
    execute(params: ChangePasswordParams): Promise<{
        message: string;
    }>;
}
export {};
