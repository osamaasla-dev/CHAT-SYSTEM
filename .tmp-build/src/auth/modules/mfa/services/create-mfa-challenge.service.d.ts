import type { FastifyReply } from 'fastify';
import { MailService } from 'src/mail/mail.service';
import { RedisService } from 'src/redis/redis.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { ConfigService } from '@nestjs/config';
import { MfaLoggingService } from './mfa-logging.service';
export declare class CreateMfaChallengeService {
    private readonly mailService;
    private readonly redisService;
    private readonly rateLimitService;
    private readonly configService;
    private readonly mfaLoggingService;
    private readonly logger;
    constructor(mailService: MailService, redisService: RedisService, rateLimitService: RateLimitService, configService: ConfigService, mfaLoggingService: MfaLoggingService);
    execute(request: RequestWithCookies, response: FastifyReply): Promise<{
        expiresIn: number;
    }>;
    private applyResendRateLimit;
}
