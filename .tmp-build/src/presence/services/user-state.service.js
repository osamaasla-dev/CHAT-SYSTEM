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
exports.UserStateService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("src/redis/redis.service");
const presence_keys_constants_1 = require("../constants/presence-keys.constants");
const blocks_service_1 = require("src/blocks/blocks.service");
const privacy_service_1 = require("src/settings/features/privacy/privacy.service");
let UserStateService = class UserStateService {
    redisService;
    blocksService;
    privacyService;
    constructor(redisService, blocksService, privacyService) {
        this.redisService = redisService;
        this.blocksService = blocksService;
        this.privacyService = privacyService;
    }
    async setUserState(state) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.userState(state.userId);
        await this.redisService.set(key, state);
    }
    async getUserState(currentUserId, targetUserId) {
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(currentUserId, targetUserId);
        if (hasBlock) {
            return null;
        }
        const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
            this.privacyService.isPresenceHidden(targetUserId),
            this.privacyService.isPresenceHidden(currentUserId),
        ]);
        if (targetPresenceHidden || currentPresenceHidden) {
            return null;
        }
        const key = presence_keys_constants_1.PRESENCE_KEYS.userState(targetUserId);
        return this.redisService.get(key);
    }
};
exports.UserStateService = UserStateService;
exports.UserStateService = UserStateService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        blocks_service_1.BlocksService,
        privacy_service_1.PrivacyService])
], UserStateService);
//# sourceMappingURL=user-state.service.js.map