import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from '@upstash/redis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private readonly redis: Redis;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService
      .get<string>('UPSTASH_REDIS_REST_URL')
      ?.trim();
    const token = this.configService
      .get<string>('UPSTASH_REDIS_REST_TOKEN')
      ?.trim();

    if (!url) {
      throw new Error('UPSTASH_REDIS_REST_URL is not configured');
    }

    if (!token) {
      throw new Error('UPSTASH_REDIS_REST_TOKEN is not configured');
    }

    this.redis = new Redis({ url, token });
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const normalizedKey = this.normalizeKey(key);
    const serialized = JSON.stringify(value);
    const options =
      ttlSeconds && ttlSeconds > 0 ? { ex: ttlSeconds } : undefined;

    await this.redis.set(normalizedKey, serialized, options);
  }

  async get<T>(key: string): Promise<T | null> {
    const normalizedKey = this.normalizeKey(key);
    const result = await this.redis.get<
      string | Record<string, unknown> | null
    >(normalizedKey);

    if (result === null || result === undefined) {
      return null;
    }

    if (typeof result !== 'string') {
      return result as T;
    }

    try {
      return JSON.parse(result) as T;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.warn(
        `Failed to parse cached value for key ${normalizedKey}, returning raw string: ${errorMessage}`,
      );
      return result as unknown as T;
    }
  }

  async delete(key: string): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    return (await this.redis.del(normalizedKey)) ?? 0;
  }

  async sAdd(key: string, ...members: string[]): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    const normalizedMembers = members
      .map((member) => member.trim())
      .filter(Boolean);
    if (normalizedMembers.length === 0) return 0;
    return this.redis.sadd(normalizedKey, normalizedMembers);
  }

  async sRem(key: string, ...members: string[]): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    const normalizedMembers = members
      .map((member) => member.trim())
      .filter(Boolean);
    if (normalizedMembers.length === 0) return 0;
    return this.redis.srem(normalizedKey, normalizedMembers);
  }

  async sMembers(key: string): Promise<string[]> {
    const normalizedKey = this.normalizeKey(key);
    const result = await this.redis.smembers<string[]>(normalizedKey);
    return result ?? [];
  }

  async sCard(key: string): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    const result = await this.redis.scard(normalizedKey);
    return result ?? 0;
  }

  async increment(key: string, amount = 1): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    return this.redis.incrby(normalizedKey, amount);
  }

  async expire(key: string, ttlSeconds: number): Promise<number> {
    const normalizedKey = this.normalizeKey(key);
    return this.redis.expire(normalizedKey, ttlSeconds);
  }

  async applyRateLimit(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<{ attempts: number; limit: number }> {
    if (limit <= 0) {
      throw new Error('Rate limit must be greater than zero');
    }

    if (windowSeconds <= 0) {
      throw new Error('Rate limit window must be greater than zero seconds');
    }

    const attempts = await this.increment(key);

    if (attempts === 1) {
      await this.expire(key, windowSeconds);
    }

    return { attempts, limit };
  }

  async remember<T>(
    key: string,
    ttlSeconds: number,
    factory: () => Promise<T>,
  ): Promise<T> {
    if (ttlSeconds <= 0) {
      throw new Error('ttlSeconds must be greater than zero');
    }

    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const freshValue = await factory();
    await this.set(key, freshValue, ttlSeconds);
    return freshValue;
  }

  private normalizeKey(key: string): string {
    const normalizedKey = key.trim();
    if (!normalizedKey) {
      throw new Error('Redis key must be a non-empty string');
    }

    return normalizedKey;
  }
}
