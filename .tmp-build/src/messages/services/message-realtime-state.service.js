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
exports.MessageRealtimeStateService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("src/redis/redis.service");
const chatViewKey = (userId, chatId) => `messages:active-chat:user:${userId}:chat:${chatId}`;
const socketChatIndexKey = (socketId) => `messages:active-chat:socket:${socketId}`;
let MessageRealtimeStateService = class MessageRealtimeStateService {
    redisService;
    constructor(redisService) {
        this.redisService = redisService;
    }
    async openChatView(userId, chatId, socketId) {
        await Promise.all([
            this.redisService.sAdd(chatViewKey(userId, chatId), socketId),
            this.redisService.sAdd(socketChatIndexKey(socketId), chatId),
        ]);
    }
    async closeChatView(userId, chatId, socketId) {
        await Promise.all([
            this.redisService.sRem(chatViewKey(userId, chatId), socketId),
            this.redisService.sRem(socketChatIndexKey(socketId), chatId),
        ]);
    }
    async clearSocketViews(userId, socketId) {
        const chatIds = await this.redisService.sMembers(socketChatIndexKey(socketId));
        await Promise.all(chatIds.map((chatId) => this.redisService.sRem(chatViewKey(userId, chatId), socketId)));
        await this.redisService.delete(socketChatIndexKey(socketId));
    }
    async isUserViewingChat(userId, chatId) {
        const count = await this.redisService.sCard(chatViewKey(userId, chatId));
        return count > 0;
    }
};
exports.MessageRealtimeStateService = MessageRealtimeStateService;
exports.MessageRealtimeStateService = MessageRealtimeStateService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], MessageRealtimeStateService);
//# sourceMappingURL=message-realtime-state.service.js.map