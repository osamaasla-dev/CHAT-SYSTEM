import { RequestContextService } from './request-context.service';
import { RedisService } from '../../redis/redis.service';
interface RateLimitParams {
    keyPrefix: string;
    identifier: string;
    limit: number;
    windowSeconds: number;
    limitExceededMessage?: string;
    logContext?: string;
}
export declare class RateLimitService {
    private readonly redisService;
    private readonly requestContextService;
    private readonly logger;
    constructor(redisService: RedisService, requestContextService: RequestContextService);
    enforceRateLimit(params: RateLimitParams): Promise<{
        key: string;
        attempts: number;
        limit: number;
    }>;
    resetRateLimit(key: string): Promise<void>;
    private buildRateLimitKey;
}
export {};
