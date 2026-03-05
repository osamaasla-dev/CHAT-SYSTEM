import { ConfigService } from '@nestjs/config';
import type { FastifyReply } from 'fastify';
import { AccountLoggingService } from './account-logging.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { RequestContextService } from 'src/common/services/request-context.service';
import { RedisService } from 'src/redis/redis.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
export declare class LoginService {
    private readonly userAuthEmailService;
    private readonly accountLoggingService;
    private readonly rateLimitService;
    private readonly requestContextService;
    private readonly redisService;
    private readonly configService;
    private readonly logger;
    constructor(userAuthEmailService: UserAuthEmailService, accountLoggingService: AccountLoggingService, rateLimitService: RateLimitService, requestContextService: RequestContextService, redisService: RedisService, configService: ConfigService);
    execute(params: {
        email: string;
        password: string;
        response: FastifyReply;
    }): Promise<{
        mfa_required: boolean;
    }>;
}
