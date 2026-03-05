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
exports.SessionPresenceService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("src/redis/redis.service");
const presence_keys_constants_1 = require("../constants/presence-keys.constants");
let SessionPresenceService = class SessionPresenceService {
    redisService;
    constructor(redisService) {
        this.redisService = redisService;
    }
    async handleNewSocket(sessionId, socket, server) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.session(sessionId);
        const oldSocketId = await this.redisService.get(key);
        if (oldSocketId && oldSocketId !== socket.id) {
            const oldSocket = server.sockets.sockets.get(oldSocketId);
            if (oldSocket && oldSocket.connected) {
                oldSocket.emit('forced_disconect');
                oldSocket.disconnect(true);
            }
        }
        await this.redisService.set(key, socket.id);
    }
    async clearSessionPresence(sessionId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.session(sessionId);
        await this.redisService.delete(key);
    }
    async getSocketIdForSession(sessionId) {
        const key = presence_keys_constants_1.PRESENCE_KEYS.session(sessionId);
        return this.redisService.get(key);
    }
};
exports.SessionPresenceService = SessionPresenceService;
exports.SessionPresenceService = SessionPresenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], SessionPresenceService);
//# sourceMappingURL=session-presence.service.js.map