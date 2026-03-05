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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const create_message_dto_1 = require("./dto/create-message.dto");
const get_chat_messages_dto_1 = require("./dto/get-chat-messages.dto");
const create_message_service_1 = require("./services/create-message.service");
const get_chat_messages_service_1 = require("./services/get-chat-messages.service");
const mark_messages_seen_service_1 = require("./services/mark-messages-seen.service");
const message_realtime_events_service_1 = require("./services/message-realtime-events.service");
let MessagesController = class MessagesController {
    createMessageService;
    getChatMessagesService;
    markMessagesSeenService;
    messageRealtimeEventsService;
    constructor(createMessageService, getChatMessagesService, markMessagesSeenService, messageRealtimeEventsService) {
        this.createMessageService = createMessageService;
        this.getChatMessagesService = getChatMessagesService;
        this.markMessagesSeenService = markMessagesSeenService;
        this.messageRealtimeEventsService = messageRealtimeEventsService;
    }
    async createMessage(user, dto) {
        const result = await this.createMessageService.execute({
            currentUser: user,
            chatId: dto.chatId,
            content: dto.content,
        });
        return {
            message: result.message,
        };
    }
    async getChatMessages(user, chatId, query) {
        return await this.getChatMessagesService.execute({
            chatId,
            userId: user.id,
            limit: query.limit,
            cursor: query.cursor,
        });
    }
    async markChatMessagesSeen(user, chatId) {
        const result = await this.markMessagesSeenService.execute({
            chatId,
            userId: user.id,
        });
        this.messageRealtimeEventsService.emitReceiptUpdates(result.realtimeUpdates);
        return {
            updatedCount: result.updatedCount,
            messageIds: result.messageIds,
        };
    }
};
exports.MessagesController = MessagesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_message_dto_1.CreateMessageDto]),
    __metadata("design:returntype", Promise)
], MessagesController.prototype, "createMessage", null);
__decorate([
    (0, common_1.Get)(':chatId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('chatId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, get_chat_messages_dto_1.GetChatMessagesDto]),
    __metadata("design:returntype", Promise)
], MessagesController.prototype, "getChatMessages", null);
__decorate([
    (0, common_1.Post)(':chatId/seen'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('chatId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], MessagesController.prototype, "markChatMessagesSeen", null);
exports.MessagesController = MessagesController = __decorate([
    (0, common_1.Controller)('messages'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __metadata("design:paramtypes", [create_message_service_1.CreateMessageService,
        get_chat_messages_service_1.GetChatMessagesService,
        mark_messages_seen_service_1.MarkMessagesSeenService,
        message_realtime_events_service_1.MessageRealtimeEventsService])
], MessagesController);
//# sourceMappingURL=messages.controller.js.map