import { Session } from '@prisma/client';
import type { JwtPayload } from 'src/auth/types/auth.types';
import type { RequestContextSnapshot } from 'src/common/services/request-context.service';
import { RefreshTokenService } from 'src/auth/modules/token/services/refresh-token.service';
import { SessionRepository } from '../repositories/session.repository';
import { SessionRevocationService } from './session-revocation.service';
import { SessionLoggingService } from './session-logging.service';
export declare class SessionSecurityService {
    private readonly sessionRepository;
    private readonly refreshTokenService;
    private readonly sessionRevocationService;
    private readonly sessionLoggingService;
    private readonly logger;
    constructor(sessionRepository: SessionRepository, refreshTokenService: RefreshTokenService, sessionRevocationService: SessionRevocationService, sessionLoggingService: SessionLoggingService);
    validateRefreshToken(refreshToken: string, context?: RequestContextSnapshot): Promise<{
        session: Session;
        payload: JwtPayload;
    }>;
}
