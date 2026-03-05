import { LoggingService } from 'src/logging/logging.service';
export declare class SessionLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    sessionRevokeUnauthorized(userId: string, sessionId: string): void;
    sessionRevoked(userId: string, sessionId: string): void;
    logoutSuccess(userId: string, sessionId: string): void;
    logoutFailed(reason: string): void;
    logoutAllDevices(userId: string): void;
    logoutAllDevicesFailed(reason: string): void;
    refreshTokenRotated(userId: string, sessionId: string): void;
}
