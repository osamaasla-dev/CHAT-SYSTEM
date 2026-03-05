import { LoggingService } from 'src/logging/logging.service';
export declare class PasswordLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    passwordChanged(userId: string): Promise<void>;
    passwordResetRequested(userId: string, email: string): Promise<void>;
    passwordResetCompleted(userId: string): Promise<void>;
    passwordResetFailed(email: string, reason: string): Promise<void>;
    passwordChangeFailed(userId: string, reason: string): Promise<void>;
}
