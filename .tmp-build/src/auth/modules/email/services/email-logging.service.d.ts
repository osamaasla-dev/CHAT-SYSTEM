import { LoggingService } from 'src/logging/logging.service';
export declare class EmailLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    emailVerified(userId: string, email: string): Promise<void>;
    emailVerificationFailed(email: string, reason: string): Promise<void>;
    emailChangeRequested(userId: string, newEmail: string): Promise<void>;
    emailChangeCompleted(userId: string, oldEmail: string, newEmail: string): Promise<void>;
    emailChangeFailed(userId: string, newEmail: string, reason: string): Promise<void>;
    verificationEmailSent(email: string, userId?: string): Promise<void>;
}
