"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateMessagePresentationService = void 0;
const common_1 = require("@nestjs/common");
let CreateMessagePresentationService = class CreateMessagePresentationService {
    buildResult(params) {
        const { message, senderId, recipientIds, recipientContext, senderTicks } = params;
        const senderMessage = this.toMessageListItem({
            id: message.id,
            chatId: message.chatId,
            senderId: message.senderId,
            content: message.content,
            contentType: message.contentType,
            createdAt: message.createdAt,
            editedAt: message.editedAt,
            isOwn: true,
            isUnread: false,
            ticks: senderTicks,
        });
        const realtimeTargets = [
            {
                userId: senderId,
                message: senderMessage,
            },
            ...recipientIds.map((recipientId) => {
                const context = recipientContext.get(recipientId);
                return {
                    userId: recipientId,
                    message: this.toMessageListItem({
                        id: message.id,
                        chatId: message.chatId,
                        senderId: message.senderId,
                        content: message.content,
                        contentType: message.contentType,
                        createdAt: message.createdAt,
                        editedAt: message.editedAt,
                        isOwn: false,
                        isUnread: !context?.isViewingChat,
                        ticks: {
                            visibleTicks: 1,
                            isBlue: false,
                        },
                    }),
                };
            }),
        ];
        return {
            message: senderMessage,
            realtimeTargets,
            chatId: message.chatId,
            senderId,
        };
    }
    toMessageListItem(input) {
        return {
            id: input.id,
            chatId: input.chatId,
            senderId: input.senderId,
            content: input.content,
            contentType: input.contentType,
            createdAt: input.createdAt.toISOString(),
            editedAt: input.editedAt?.toISOString() ?? null,
            isOwn: input.isOwn,
            isUnread: input.isUnread,
            ticks: input.ticks,
        };
    }
};
exports.CreateMessagePresentationService = CreateMessagePresentationService;
exports.CreateMessagePresentationService = CreateMessagePresentationService = __decorate([
    (0, common_1.Injectable)()
], CreateMessagePresentationService);
//# sourceMappingURL=create-message-presentation.service.js.map