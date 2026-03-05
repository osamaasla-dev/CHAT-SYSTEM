"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatsModule = void 0;
const common_1 = require("@nestjs/common");
const chats_controller_1 = require("./chats.controller");
const prisma_module_1 = require("src/prisma/prisma.module");
const chat_repository_1 = require("./repositories/chat.repository");
const chat_participant_repository_1 = require("./repositories/chat-participant.repository");
const get_private_chat_service_1 = require("./services/get-private-chat.service");
const clear_chat_service_1 = require("./services/clear-chat.service");
const users_module_1 = require("src/users/users.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const profile_module_1 = require("src/users/features/profile/profile.module");
const media_module_1 = require("src/media/media.module");
const common_module_1 = require("src/common/common.module");
const delete_chat_service_1 = require("./services/delete-chat.service");
const update_chat_notifications_service_1 = require("./services/update-chat-notifications.service");
const private_chat_response_mapper_1 = require("./services/private-chat-response.mapper");
const chat_access_service_1 = require("./services/chat-access.service");
let ChatsModule = class ChatsModule {
};
exports.ChatsModule = ChatsModule;
exports.ChatsModule = ChatsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            users_module_1.UsersModule,
            sessions_module_1.SessionsModule,
            profile_module_1.ProfileModule,
            media_module_1.MediaModule,
            common_module_1.CommonModule,
        ],
        providers: [
            chat_repository_1.ChatRepository,
            chat_participant_repository_1.ChatParticipantRepository,
            get_private_chat_service_1.GetPrivateChatService,
            clear_chat_service_1.ClearChatService,
            delete_chat_service_1.DeleteChatService,
            update_chat_notifications_service_1.UpdateChatNotificationsService,
            private_chat_response_mapper_1.PrivateChatResponseMapper,
            chat_access_service_1.ChatAccessService,
        ],
        controllers: [chats_controller_1.ChatsController],
        exports: [chat_access_service_1.ChatAccessService],
    })
], ChatsModule);
//# sourceMappingURL=chats.module.js.map