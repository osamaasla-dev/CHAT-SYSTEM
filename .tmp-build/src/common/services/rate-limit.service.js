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
var RateLimitService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitService = void 0;
const common_1 = require("@nestjs/common");
const request_context_service_1 = require("./request-context.service");
const redis_service_1 = require("../../redis/redis.service");
const throttler_1 = require("@nestjs/throttler");
let RateLimitService = RateLimitService_1 = class RateLimitService {
    redisService;
    requestContextService;
    logger = new common_1.Logger(RateLimitService_1.name);
    constructor(redisService, requestContextService) {
        this.redisService = redisService;
        this.requestContextService = requestContextService;
    }
    async enforceRateLimit(params) {
        const { keyPrefix, identifier, limit, windowSeconds, limitExceededMessage = 'TOO_MANY_ATTEMPTS', logContext, } = params;
        const sessionContext = this.requestContextService.snapshot();
        const ip = sessionContext.ip ?? 'unknown';
        const rateLimitKey = this.buildRateLimitKey(keyPrefix, identifier, ip);
        const { attempts } = await this.redisService.applyRateLimit(rateLimitKey, limit, windowSeconds);
        if (attempts > limit) {
            const contextMessage = logContext ?? `identifier=${identifier} ip=${ip}`;
            this.logger.warn(`Rate limit exceeded for ${contextMessage}`);
            throw new throttler_1.ThrottlerException(limitExceededMessage);
        }
        return { key: rateLimitKey, attempts, limit };
    }
    async resetRateLimit(key) {
        await this.redisService.delete(key);
    }
    buildRateLimitKey(keyPrefix, key, ip) {
        const normalizedKey = key.trim().toLowerCase();
        const normalizedIp = ip || 'unknown';
        return `${keyPrefix}:${normalizedKey}:${normalizedIp}`;
    }
};
exports.RateLimitService = RateLimitService;
exports.RateLimitService = RateLimitService = RateLimitService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        request_context_service_1.RequestContextService])
], RateLimitService);
//# sourceMappingURL=rate-limit.service.js.map