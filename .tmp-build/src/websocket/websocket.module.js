"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsocketModule = void 0;
const common_1 = require("@nestjs/common");
const chat_gateway_1 = require("./chat/chat.gateway");
const ws_session_guard_1 = require("./guards/ws-session.guard");
const sessions_module_1 = require("src/sessions/sessions.module");
const token_module_1 = require("src/auth/modules/token/token.module");
const presence_module_1 = require("src/presence/presence.module");
const blocks_module_1 = require("src/blocks/blocks.module");
const privacy_module_1 = require("src/settings/features/privacy/privacy.module");
const chats_module_1 = require("src/chats/chats.module");
const messages_module_1 = require("src/messages/messages.module");
let WebsocketModule = class WebsocketModule {
};
exports.WebsocketModule = WebsocketModule;
exports.WebsocketModule = WebsocketModule = __decorate([
    (0, common_1.Module)({
        imports: [
            sessions_module_1.SessionsModule,
            token_module_1.TokenModule,
            presence_module_1.PresenceModule,
            blocks_module_1.BlocksModule,
            privacy_module_1.PrivacyModule,
            chats_module_1.ChatsModule,
            messages_module_1.MessagesModule,
        ],
        providers: [chat_gateway_1.ChatGateway, ws_session_guard_1.WsSessionGuard],
    })
], WebsocketModule);
//# sourceMappingURL=websocket.module.js.map