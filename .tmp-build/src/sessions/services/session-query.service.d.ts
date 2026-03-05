import { SessionRepository } from '../repositories/session.repository';
export declare class SessionQueryService {
    private readonly sessionRepository;
    constructor(sessionRepository: SessionRepository);
    getSessionsForUser(userId: string): Promise<{
        id: string;
        userId: string;
        expiresAt: Date;
        revokedAt: Date | null;
        refreshVersion: number;
        ip: string | null;
        userAgent: string | null;
    }[]>;
}
