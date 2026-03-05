import { LoggingService } from 'src/logging/logging.service';
export declare class GoogleLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    googleLoginInitiated(userId: string, email: string): Promise<void>;
    googleLoginSuccess(userId: string, email: string): Promise<void>;
    googleLoginFailed(error: string): Promise<void>;
    googleCallbackReceived(code: string, state: string): Promise<void>;
    googleUserCreated(userId: string, email: string): Promise<void>;
    googleUserLinked(userId: string, email: string): Promise<void>;
}
