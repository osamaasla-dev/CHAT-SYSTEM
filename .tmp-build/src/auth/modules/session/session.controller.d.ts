import type { FastifyReply } from 'fastify';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { IntrospectTokenService } from './services/introspect-token.service';
import { LogoutAllDevicesService } from './services/logout-all-devices.service';
import { LogoutService } from './services/logout.service';
import { RefreshTokensService } from './services/refresh-tokens.service';
import { RevokeSessionService } from './services/revoke-session.service';
import { SessionQueryService } from 'src/sessions/services/session-query.service';
export declare class SessionController {
    private readonly introspectTokenService;
    private readonly refreshTokensService;
    private readonly logoutService;
    private readonly logoutAllDevicesService;
    private readonly sessionQueryService;
    private readonly revokeSessionService;
    constructor(introspectTokenService: IntrospectTokenService, refreshTokensService: RefreshTokensService, logoutService: LogoutService, logoutAllDevicesService: LogoutAllDevicesService, sessionQueryService: SessionQueryService, revokeSessionService: RevokeSessionService);
    introspectToken(request: RequestWithCookies): Promise<import("./types/session.types").TokenIntrospectionResponse>;
    refreshTokens(request: RequestWithCookies, response: FastifyReply): Promise<{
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
    logout(request: RequestWithCookies): Promise<{
        message: string;
    }>;
    logoutFromAllDevices(request: RequestWithCookies): Promise<void>;
    getSessions(user: CurrentUserType): Promise<{
        id: string;
        userId: string;
        expiresAt: Date;
        revokedAt: Date | null;
        refreshVersion: number;
        ip: string | null;
        userAgent: string | null;
    }[]>;
    revokeSession(request: RequestWithCookies, sessionId: string): Promise<{
        message: string;
    }>;
}
