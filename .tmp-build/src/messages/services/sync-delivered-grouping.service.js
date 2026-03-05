"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncDeliveredGroupingService = void 0;
const common_1 = require("@nestjs/common");
let SyncDeliveredGroupingService = class SyncDeliveredGroupingService {
    buildSenderGroups(pendingDeliveries) {
        const senderGroups = new Map();
        for (const row of pendingDeliveries) {
            const groupKey = `${row.message.senderId}:${row.message.chatId}`;
            const existing = senderGroups.get(groupKey);
            if (existing) {
                existing.messageIds.push(row.messageId);
                continue;
            }
            senderGroups.set(groupKey, {
                senderId: row.message.senderId,
                chatId: row.message.chatId,
                messageIds: [row.messageId],
            });
        }
        return senderGroups;
    }
};
exports.SyncDeliveredGroupingService = SyncDeliveredGroupingService;
exports.SyncDeliveredGroupingService = SyncDeliveredGroupingService = __decorate([
    (0, common_1.Injectable)()
], SyncDeliveredGroupingService);
//# sourceMappingURL=sync-delivered-grouping.service.js.map