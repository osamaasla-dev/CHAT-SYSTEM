import type { FastifyReply } from 'fastify';
import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/redis/redis.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MfaLoggingService } from './mfa-logging.service';
import { RequestWithCookies } from 'src/common/types/request.types';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
import { TokenManagerService } from '../../token/services/token-manager.service';
import { SessionLifecycleService } from 'src/sessions/services/session-lifecycle.service';
export declare class VerifyMfaChallengeService {
    private readonly redisService;
    private readonly rateLimitService;
    private readonly configService;
    private readonly sessionLifecycleService;
    private readonly tokenManager;
    private readonly mfaLoggingService;
    private readonly userAuthAccountService;
    private readonly logger;
    constructor(redisService: RedisService, rateLimitService: RateLimitService, configService: ConfigService, sessionLifecycleService: SessionLifecycleService, tokenManager: TokenManagerService, mfaLoggingService: MfaLoggingService, userAuthAccountService: UserAuthAccountService);
    execute(code: string, request: RequestWithCookies, response: FastifyReply): Promise<{
        verified: boolean;
    }>;
    private applyVerifyRateLimit;
}
