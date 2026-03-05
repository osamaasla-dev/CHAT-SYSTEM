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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserPresenceService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("src/redis/redis.service");
const presence_keys_constants_1 = require("../constants/presence-keys.constants");
let UserPresenceService = class UserPresenceService {
    redisService;
    constructor(redisService) {
        this.redisService = redisService;
    }
    async addSessionToUser(userId, sessionId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.userSessions(userId);
        await this.redisService.sAdd(key, sessionId);
    }
    async removeSessionFromUser(userId, sessionId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.userSessions(userId);
        await this.redisService.sRem(key, sessionId);
    }
    async getUserSessions(userId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.userSessions(userId);
        return this.redisService.sMembers(key);
    }
    async isUserOnline(userId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.userSessions(userId);
        const count = await this.redisService.sCard(key);
        return count > 0;
    }
};
exports.UserPresenceService = UserPresenceService;
exports.UserPresenceService = UserPresenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], UserPresenceService);
//# sourceMappingURL=user-presence.service.js.map