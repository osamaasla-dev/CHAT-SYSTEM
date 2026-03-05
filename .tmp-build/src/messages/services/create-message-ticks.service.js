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
exports.CreateMessageTicksService = void 0;
const common_1 = require("@nestjs/common");
const message_receipt_visibility_service_1 = require("./message-receipt-visibility.service");
let CreateMessageTicksService = class CreateMessageTicksService {
    messageReceiptVisibilityService;
    constructor(messageReceiptVisibilityService) {
        this.messageReceiptVisibilityService = messageReceiptVisibilityService;
    }
    async computeSenderTick(params) {
        const { senderId, recipientIds, recipientContext, tx } = params;
        if (recipientIds.length === 0) {
            return { visibleTicks: 1, isBlue: false };
        }
        const canShowAdvancedTicks = await this.messageReceiptVisibilityService.canShowAdvancedTicksForRecipients(senderId, recipientIds, tx);
        const allRecipientsViewing = recipientIds.every((recipientId) => recipientContext.get(recipientId)?.isViewingChat);
        if (allRecipientsViewing && canShowAdvancedTicks) {
            return { visibleTicks: 2, isBlue: true };
        }
        const allRecipientsOnline = recipientIds.every((recipientId) => recipientContext.get(recipientId)?.isOnline);
        if (allRecipientsOnline) {
            return { visibleTicks: 2, isBlue: false };
        }
        return { visibleTicks: 1, isBlue: false };
    }
};
exports.CreateMessageTicksService = CreateMessageTicksService;
exports.CreateMessageTicksService = CreateMessageTicksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [message_receipt_visibility_service_1.MessageReceiptVisibilityService])
], CreateMessageTicksService);
//# sourceMappingURL=create-message-ticks.service.js.map