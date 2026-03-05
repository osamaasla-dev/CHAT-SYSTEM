import { LoggingService } from 'src/logging/logging.service';
export declare class SessionLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    sessionNotFound(sessionId: string): Promise<void>;
    sessionUserMismatch(userId: string, sessionId: string, tokenSub: string): Promise<void>;
    sessionAlreadyRevoked(userId: string, sessionId: string): Promise<void>;
    sessionIpMismatch(userId: string, sessionId: string, expectedIp: string | null, requestIp: string | undefined): Promise<void>;
    sessionUserAgentMismatch(userId: string, sessionId: string, expectedUserAgent: string | null, requestUserAgent: string | undefined): Promise<void>;
    sessionExpired(userId: string, sessionId: string): Promise<void>;
    sessionVersionMismatch(userId: string, sessionId: string, expectedVersion: number, tokenVersion: number): Promise<void>;
    sessionRefreshTokenInvalid(userId: string, sessionId: string): Promise<void>;
}
