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
exports.MessageReceiptVisibilityService = void 0;
const common_1 = require("@nestjs/common");
const privacy_service_1 = require("src/settings/features/privacy/privacy.service");
let MessageReceiptVisibilityService = class MessageReceiptVisibilityService {
    privacyService;
    constructor(privacyService) {
        this.privacyService = privacyService;
    }
    async getReadReceiptsPolicy(userId, tx) {
        const settings = await this.privacyService.ensureSettingsForUser(userId, tx);
        return {
            readReceiptsVisibility: settings.readReceiptsVisibility,
            readReceiptsVisibilityUpdatedAt: settings.readReceiptsVisibilityUpdatedAt,
        };
    }
    async getReadReceiptsPolicies(userIds, tx) {
        const uniqueUserIds = [...new Set(userIds)];
        const entries = await Promise.all(uniqueUserIds.map(async (userId) => {
            const policy = await this.getReadReceiptsPolicy(userId, tx);
            return [userId, policy];
        }));
        return new Map(entries);
    }
    canUserShareReadReceiptsForMessage(policy, messageCreatedAt) {
        if (policy.readReceiptsVisibility) {
            return true;
        }
        if (!policy.readReceiptsVisibilityUpdatedAt) {
            return false;
        }
        return messageCreatedAt < policy.readReceiptsVisibilityUpdatedAt;
    }
    canShowAdvancedTicksForMessageBetweenPolicies(senderPolicy, recipientPolicy, messageCreatedAt) {
        return (this.canUserShareReadReceiptsForMessage(senderPolicy, messageCreatedAt) &&
            this.canUserShareReadReceiptsForMessage(recipientPolicy, messageCreatedAt));
    }
    async canShowAdvancedTicksBetweenUsers(senderId, recipientId, tx) {
        const [senderPolicy, recipientPolicy] = await Promise.all([
            this.getReadReceiptsPolicy(senderId, tx),
            this.getReadReceiptsPolicy(recipientId, tx),
        ]);
        return (senderPolicy.readReceiptsVisibility &&
            recipientPolicy.readReceiptsVisibility);
    }
    async canShowAdvancedTicksForRecipients(senderId, recipientIds, tx) {
        if (recipientIds.length === 0) {
            return false;
        }
        const [senderPolicy, recipientPolicies] = await Promise.all([
            this.getReadReceiptsPolicy(senderId, tx),
            Promise.all(recipientIds.map((recipientId) => this.getReadReceiptsPolicy(recipientId, tx))),
        ]);
        return (senderPolicy.readReceiptsVisibility &&
            recipientPolicies.every((policy) => policy.readReceiptsVisibility));
    }
};
exports.MessageReceiptVisibilityService = MessageReceiptVisibilityService;
exports.MessageReceiptVisibilityService = MessageReceiptVisibilityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [privacy_service_1.PrivacyService])
], MessageReceiptVisibilityService);
//# sourceMappingURL=message-receipt-visibility.service.js.map