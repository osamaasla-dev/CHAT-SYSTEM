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
exports.MessageReceiptRealtimeUpdateService = void 0;
const common_1 = require("@nestjs/common");
const message_receipt_visibility_service_1 = require("./message-receipt-visibility.service");
let MessageReceiptRealtimeUpdateService = class MessageReceiptRealtimeUpdateService {
    messageReceiptVisibilityService;
    constructor(messageReceiptVisibilityService) {
        this.messageReceiptVisibilityService = messageReceiptVisibilityService;
    }
    async buildSeenUpdates(params) {
        const { senderGroups, chatId, recipientId } = params;
        const updates = [];
        const recipientPolicy = await this.messageReceiptVisibilityService.getReadReceiptsPolicy(recipientId);
        for (const [senderId, messages] of senderGroups.entries()) {
            const senderPolicy = await this.messageReceiptVisibilityService.getReadReceiptsPolicy(senderId);
            const blueMessageIds = [];
            const grayMessageIds = [];
            for (const message of messages) {
                const canShowAdvancedTicks = this.messageReceiptVisibilityService.canShowAdvancedTicksForMessageBetweenPolicies(senderPolicy, recipientPolicy, message.createdAt);
                if (canShowAdvancedTicks) {
                    blueMessageIds.push(message.id);
                }
                else {
                    grayMessageIds.push(message.id);
                }
            }
            if (blueMessageIds.length > 0) {
                updates.push({
                    targetUserId: senderId,
                    chatId,
                    messageIds: blueMessageIds,
                    ticks: { visibleTicks: 2, isBlue: true },
                });
            }
            if (grayMessageIds.length > 0) {
                updates.push({
                    targetUserId: senderId,
                    chatId,
                    messageIds: grayMessageIds,
                    ticks: { visibleTicks: 2, isBlue: false },
                });
            }
        }
        return updates;
    }
    buildDeliveredUpdates(params) {
        const { senderGroups } = params;
        const updates = [];
        for (const group of senderGroups.values()) {
            updates.push({
                targetUserId: group.senderId,
                chatId: group.chatId,
                messageIds: group.messageIds,
                ticks: { visibleTicks: 2, isBlue: false },
            });
        }
        return updates;
    }
};
exports.MessageReceiptRealtimeUpdateService = MessageReceiptRealtimeUpdateService;
exports.MessageReceiptRealtimeUpdateService = MessageReceiptRealtimeUpdateService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [message_receipt_visibility_service_1.MessageReceiptVisibilityService])
], MessageReceiptRealtimeUpdateService);
//# sourceMappingURL=message-receipt-realtime-update.service.js.map