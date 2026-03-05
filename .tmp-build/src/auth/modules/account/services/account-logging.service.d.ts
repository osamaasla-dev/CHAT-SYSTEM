import { LoggingService } from 'src/logging/logging.service';
export declare class AccountLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    signupStarted(email: string, name: string): Promise<void>;
    signupCompleted(userId: string, email: string, name: string): Promise<void>;
    signupFailed(email: string, reason: string): Promise<void>;
    loginStarted(email: string): Promise<void>;
    loginCompleted(userId: string, email: string, sessionId: string): Promise<void>;
    loginFailed(email: string, reason: string): Promise<void>;
    mfaRequired(userId: string, email: string): Promise<void>;
    verificationEmailSent(email: string, userId?: string): Promise<void>;
}
