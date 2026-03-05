"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetChatMessagesPresentationService = void 0;
const common_1 = require("@nestjs/common");
let GetChatMessagesPresentationService = class GetChatMessagesPresentationService {
    toItems(params) {
        const { rows, viewerId, recipientIds, canShowAdvancedTicksForMessage } = params;
        const recipientIdsSet = new Set(recipientIds);
        return rows.map((message) => {
            const isOwn = message.senderId === viewerId;
            const myReceipt = message.receipts.find((receipt) => receipt.userId === viewerId);
            const isUnread = !isOwn && Boolean(myReceipt && !myReceipt.seenAt);
            let visibleTicks = 1;
            let isBlue = false;
            if (isOwn && recipientIds.length > 0) {
                const recipientReceipts = message.receipts.filter((receipt) => recipientIdsSet.has(receipt.userId));
                const seenByAll = recipientReceipts.length === recipientIds.length &&
                    recipientReceipts.every((receipt) => Boolean(receipt.seenAt));
                const deliveredToAll = recipientReceipts.length === recipientIds.length &&
                    recipientReceipts.every((receipt) => Boolean(receipt.deliveredAt) || Boolean(receipt.seenAt));
                if (seenByAll && canShowAdvancedTicksForMessage(message.createdAt)) {
                    visibleTicks = 2;
                    isBlue = true;
                }
                else if (deliveredToAll) {
                    visibleTicks = 2;
                }
            }
            return {
                id: message.id,
                chatId: message.chatId,
                senderId: message.senderId,
                content: message.content,
                contentType: message.contentType,
                createdAt: message.createdAt.toISOString(),
                editedAt: message.editedAt?.toISOString() ?? null,
                isOwn,
                isUnread,
                ticks: {
                    visibleTicks,
                    isBlue,
                },
            };
        });
    }
};
exports.GetChatMessagesPresentationService = GetChatMessagesPresentationService;
exports.GetChatMessagesPresentationService = GetChatMessagesPresentationService = __decorate([
    (0, common_1.Injectable)()
], GetChatMessagesPresentationService);
//# sourceMappingURL=get-chat-messages-presentation.service.js.map