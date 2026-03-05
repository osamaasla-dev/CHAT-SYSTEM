"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MessageRealtimeEventsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageRealtimeEventsService = void 0;
const common_1 = require("@nestjs/common");
let MessageRealtimeEventsService = MessageRealtimeEventsService_1 = class MessageRealtimeEventsService {
    logger = new common_1.Logger(MessageRealtimeEventsService_1.name);
    server = null;
    bindServer(server) {
        this.server = server;
    }
    emitMessageCreated(payload) {
        if (!this.server) {
            this.logger.debug('Skipping message:new emit because socket server is not bound');
            return;
        }
        for (const target of payload.realtimeTargets) {
            this.server.to(`user:${target.userId}`).emit('message:new', {
                chatId: payload.chatId,
                message: target.message,
            });
        }
    }
    emitReceiptUpdates(updates) {
        if (!this.server) {
            this.logger.debug('Skipping message:receipt:update emit because socket server is not bound');
            return;
        }
        for (const update of updates) {
            if (update.messageIds.length === 0) {
                continue;
            }
            this.server
                .to(`user:${update.targetUserId}`)
                .emit('message:receipt:update', {
                chatId: update.chatId,
                messageIds: update.messageIds,
                ticks: update.ticks,
            });
        }
    }
};
exports.MessageRealtimeEventsService = MessageRealtimeEventsService;
exports.MessageRealtimeEventsService = MessageRealtimeEventsService = MessageRealtimeEventsService_1 = __decorate([
    (0, common_1.Injectable)()
], MessageRealtimeEventsService);
//# sourceMappingURL=message-realtime-events.service.js.map