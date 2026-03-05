import type { FastifyReply } from 'fastify';
import { RequestContextService } from 'src/common/services/request-context.service';
import { UsersService } from 'src/users/users.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { SessionLoggingService } from './session-logging.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { TokenManagerService } from 'src/auth/modules/token/services/token-manager.service';
import { SessionSecurityService } from 'src/sessions/services/session-security.service';
import { SessionLifecycleService } from 'src/sessions/services/session-lifecycle.service';
export declare class RefreshTokensService {
    private readonly requestContextService;
    private readonly sessionSecurityService;
    private readonly sessionLifecycleService;
    private readonly usersService;
    private readonly tokenManager;
    private readonly sessionLoggingService;
    private readonly rateLimitService;
    private readonly logger;
    constructor(requestContextService: RequestContextService, sessionSecurityService: SessionSecurityService, sessionLifecycleService: SessionLifecycleService, usersService: UsersService, tokenManager: TokenManagerService, sessionLoggingService: SessionLoggingService, rateLimitService: RateLimitService);
    execute(request: RequestWithCookies, response: FastifyReply): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            name: string;
            id: string;
            username: string;
            email: string;
            password: string | null;
            avatarMediaId: string | null;
            role: import("@prisma/client").$Enums.UserRole;
            emailVerifiedAt: Date | null;
            emailVerificationToken: string | null;
            emailVerificationExpiresAt: Date | null;
            pendingEmail: string | null;
            resetPasswordToken: string | null;
            resetPasswordExpiresAt: Date | null;
            passwordChangedAt: Date | null;
            status: import("@prisma/client").$Enums.UserStatus;
            lastLoginAt: Date | null;
            statusMessage: string | null;
            emojiStatus: string | null;
            presenceStatus: import("@prisma/client").$Enums.PresenceStatus;
            lastSeenAt: Date | null;
            deletedAt: Date | null;
        };
    }>;
}
