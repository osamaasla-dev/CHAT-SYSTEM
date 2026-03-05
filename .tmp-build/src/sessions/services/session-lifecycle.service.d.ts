import type { Prisma, Session } from '@prisma/client';
import type { RequestContextSnapshot } from 'src/common/services/request-context.service';
import { SessionRepository } from '../repositories/session.repository';
import { SessionRevocationService } from './session-revocation.service';
export declare class SessionLifecycleService {
    private readonly sessionRepository;
    private readonly sessionRevocationService;
    private readonly logger;
    constructor(sessionRepository: SessionRepository, sessionRevocationService: SessionRevocationService);
    createSession(userId: string, context?: RequestContextSnapshot, tx?: Prisma.TransactionClient): Promise<Session>;
    persistRefreshToken(sessionId: string, refreshToken: string, currentRefreshVersion: number, context?: RequestContextSnapshot, tx?: Prisma.TransactionClient): Promise<void>;
}
