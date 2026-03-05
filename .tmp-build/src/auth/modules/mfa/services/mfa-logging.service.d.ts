import { LoggingService } from 'src/logging/logging.service';
export declare class MfaLoggingService {
    private readonly loggingService;
    constructor(loggingService: LoggingService);
    mfaChallengeCreated(userId: string, email: string): Promise<void>;
    mfaChallengeVerified(userId: string): Promise<void>;
    mfaChallengeFailed(userId: string, reason: string): Promise<void>;
    mfaCodeSent(userId: string, email: string): Promise<void>;
    mfaVerificationRateLimited(userId: string): Promise<void>;
    mfaResendRateLimited(userId: string): Promise<void>;
}
