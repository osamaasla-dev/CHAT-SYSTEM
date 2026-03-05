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
exports.ChatsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const get_private_chat_service_1 = require("./services/get-private-chat.service");
const clear_chat_service_1 = require("./services/clear-chat.service");
const delete_chat_service_1 = require("./services/delete-chat.service");
const update_chat_notifications_service_1 = require("./services/update-chat-notifications.service");
const update_chat_notifications_dto_1 = require("./dto/update-chat-notifications.dto");
let ChatsController = class ChatsController {
    getPrivateChatService;
    clearChatService;
    deleteChatService;
    updateChatNotificationsService;
    constructor(getPrivateChatService, clearChatService, deleteChatService, updateChatNotificationsService) {
        this.getPrivateChatService = getPrivateChatService;
        this.clearChatService = clearChatService;
        this.deleteChatService = deleteChatService;
        this.updateChatNotificationsService = updateChatNotificationsService;
    }
    async openOrGetPrivateChat(user, otherUserId) {
        return await this.getPrivateChatService.ensurePrivateChat(user.id, otherUserId);
    }
    async clearChat(user, chatId) {
        return await this.clearChatService.execute(user.id, chatId);
    }
    async deleteChat(user, chatId) {
        return await this.deleteChatService.execute(user.id, chatId);
    }
    async updateChatNotificationsMute(user, chatId, dto) {
        return await this.updateChatNotificationsService.execute(user.id, chatId, dto.mute, dto.muteUntil ?? null, dto.muteForever ?? false);
    }
};
exports.ChatsController = ChatsController;
__decorate([
    (0, common_1.Get)('private/:otherUserId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('otherUserId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatsController.prototype, "openOrGetPrivateChat", null);
__decorate([
    (0, common_1.Patch)(':chatId/clear'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('chatId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatsController.prototype, "clearChat", null);
__decorate([
    (0, common_1.Delete)(':chatId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('chatId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatsController.prototype, "deleteChat", null);
__decorate([
    (0, common_1.Patch)(':chatId/notifications'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('chatId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_chat_notifications_dto_1.UpdateMuteChatNotificationsDto]),
    __metadata("design:returntype", Promise)
], ChatsController.prototype, "updateChatNotificationsMute", null);
exports.ChatsController = ChatsController = __decorate([
    (0, common_1.Controller)('chats'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __metadata("design:paramtypes", [get_private_chat_service_1.GetPrivateChatService,
        clear_chat_service_1.ClearChatService,
        delete_chat_service_1.DeleteChatService,
        update_chat_notifications_service_1.UpdateChatNotificationsService])
], ChatsController);
//# sourceMappingURL=chats.controller.js.map