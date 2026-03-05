import type { Prisma, Session } from '@prisma/client';
import { SessionRepository } from '../repositories/session.repository';
export declare class SessionRevocationService {
    private readonly sessionRepository;
    constructor(sessionRepository: SessionRepository);
    revokeSession(sessionId: string, tx?: Prisma.TransactionClient): Promise<{
        id: string;
        expiresAt: Date;
        userId: string;
        hashedRefreshToken: string | null;
        revokedAt: Date | null;
        refreshVersion: number;
        ip: string | null;
        userAgent: string | null;
    }>;
    revokeAllSessionsForUser(userId: string): Prisma.PrismaPromise<Prisma.BatchPayload>;
    revokeAllOtherSessions(userId: string, activeSessionId: string): Prisma.PrismaPromise<Prisma.BatchPayload>;
    findSessionById(sessionId: string): Promise<Session | null>;
}
