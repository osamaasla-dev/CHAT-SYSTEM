import { ConfigService } from '@nestjs/config';
export declare class RedisService {
    private readonly configService;
    private readonly logger;
    private readonly redis;
    constructor(configService: ConfigService);
    set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
    get<T>(key: string): Promise<T | null>;
    delete(key: string): Promise<number>;
    sAdd(key: string, ...members: string[]): Promise<number>;
    sRem(key: string, ...members: string[]): Promise<number>;
    sMembers(key: string): Promise<string[]>;
    sCard(key: string): Promise<number>;
    increment(key: string, amount?: number): Promise<number>;
    expire(key: string, ttlSeconds: number): Promise<number>;
    applyRateLimit(key: string, limit: number, windowSeconds: number): Promise<{
        attempts: number;
        limit: number;
    }>;
    remember<T>(key: string, ttlSeconds: number, factory: () => Promise<T>): Promise<T>;
}
