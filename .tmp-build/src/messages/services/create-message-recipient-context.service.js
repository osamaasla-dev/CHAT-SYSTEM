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
exports.CreateMessageRecipientContextService = void 0;
const common_1 = require("@nestjs/common");
const user_presence_service_1 = require("src/presence/services/user-presence.service");
const message_realtime_state_service_1 = require("./message-realtime-state.service");
let CreateMessageRecipientContextService = class CreateMessageRecipientContextService {
    userPresenceService;
    messageRealtimeStateService;
    constructor(userPresenceService, messageRealtimeStateService) {
        this.userPresenceService = userPresenceService;
        this.messageRealtimeStateService = messageRealtimeStateService;
    }
    async build(recipientIds, chatId) {
        if (recipientIds.length === 0) {
            return new Map();
        }
        const contextEntries = await Promise.all(recipientIds.map(async (recipientId) => {
            const [isOnline, isViewingChat] = await Promise.all([
                this.userPresenceService.isUserOnline(recipientId),
                this.messageRealtimeStateService.isUserViewingChat(recipientId, chatId),
            ]);
            return [
                recipientId,
                {
                    isOnline,
                    isViewingChat,
                },
            ];
        }));
        return new Map(contextEntries);
    }
};
exports.CreateMessageRecipientContextService = CreateMessageRecipientContextService;
exports.CreateMessageRecipientContextService = CreateMessageRecipientContextService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_presence_service_1.UserPresenceService,
        message_realtime_state_service_1.MessageRealtimeStateService])
], CreateMessageRecipientContextService);
//# sourceMappingURL=create-message-recipient-context.service.js.map