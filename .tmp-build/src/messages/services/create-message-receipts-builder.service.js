"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateMessageReceiptsBuilderService = void 0;
const common_1 = require("@nestjs/common");
let CreateMessageReceiptsBuilderService = class CreateMessageReceiptsBuilderService {
    build(params) {
        const { participantIds, senderId, messageId, sentAt, recipientsContext } = params;
        return participantIds.map((participantId) => {
            if (participantId === senderId) {
                return {
                    messageId,
                    userId: participantId,
                    sentAt,
                };
            }
            const recipientContext = recipientsContext.get(participantId);
            return {
                messageId,
                userId: participantId,
                sentAt,
                deliveredAt: recipientContext?.isOnline && !recipientContext?.isViewingChat
                    ? sentAt
                    : null,
                seenAt: recipientContext?.isViewingChat ? sentAt : null,
            };
        });
    }
};
exports.CreateMessageReceiptsBuilderService = CreateMessageReceiptsBuilderService;
exports.CreateMessageReceiptsBuilderService = CreateMessageReceiptsBuilderService = __decorate([
    (0, common_1.Injectable)()
], CreateMessageReceiptsBuilderService);
//# sourceMappingURL=create-message-receipts-builder.service.js.map