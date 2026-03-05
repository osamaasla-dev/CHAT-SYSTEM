"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_1 = require("@upstash/redis");
let RedisService = RedisService_1 = class RedisService {
    configService;
    logger = new common_1.Logger(RedisService_1.name);
    redis;
    constructor(configService) {
        this.configService = configService;
        const url = this.configService.get('UPSTASH_REDIS_REST_URL');
        const token = this.configService.get('UPSTASH_REDIS_REST_TOKEN');
        if (!url) {
            throw new Error('UPSTASH_REDIS_REST_URL is not configured');
        }
        if (!token) {
            throw new Error('UPSTASH_REDIS_REST_TOKEN is not configured');
        }
        this.redis = new redis_1.Redis({ url, token });
    }
    async set(key, value, ttlSeconds) {
        const serialized = JSON.stringify(value);
        const options = ttlSeconds && ttlSeconds > 0 ? { ex: ttlSeconds } : undefined;
        await this.redis.set(key, serialized, options);
    }
    async get(key) {
        const result = await this.redis.get(key);
        if (result === null || result === undefined) {
            return null;
        }
        if (typeof result !== 'string') {
            return result;
        }
        try {
            return JSON.parse(result);
        }
        catch (error) {
            this.logger.warn(`Failed to parse cached value for key ${key}, returning raw string`, error);
            return result;
        }
    }
    async delete(key) {
        return (await this.redis.del(key)) ?? 0;
    }
    async sAdd(key, ...members) {
        if (members.length === 0)
            return 0;
        return this.redis.sadd(key, members);
    }
    async sRem(key, ...members) {
        if (members.length === 0)
            return 0;
        return this.redis.srem(key, members);
    }
    async sMembers(key) {
        const result = await this.redis.smembers(key);
        return result ?? [];
    }
    async sCard(key) {
        const result = await this.redis.scard(key);
        return result ?? 0;
    }
    async increment(key, amount = 1) {
        return this.redis.incrby(key, amount);
    }
    async expire(key, ttlSeconds) {
        return this.redis.expire(key, ttlSeconds);
    }
    async applyRateLimit(key, limit, windowSeconds) {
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
    async remember(key, ttlSeconds, factory) {
        const cached = await this.get(key);
        if (cached !== null) {
            return cached;
        }
        const freshValue = await factory();
        await this.set(key, freshValue, ttlSeconds);
        return freshValue;
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map