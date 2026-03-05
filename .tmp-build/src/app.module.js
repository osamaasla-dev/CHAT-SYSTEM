"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const users_module_1 = require("./users/users.module");
const auth_module_1 = require("./auth/auth.module");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const common_module_1 = require("./common/common.module");
const request_context_middleware_1 = require("./common/middleware/request-context.middleware");
const core_1 = require("@nestjs/core");
const request_context_interceptor_1 = require("./common/interceptors/request-context.interceptor");
const sessions_module_1 = require("./sessions/sessions.module");
const logging_module_1 = require("./logging/logging.module");
const mail_module_1 = require("./mail/mail.module");
const redis_module_1 = require("./redis/redis.module");
const media_module_1 = require("./media/media.module");
const moderation_module_1 = require("./moderation/moderation.module");
const settings_module_1 = require("./settings/settings.module");
const blocks_module_1 = require("./blocks/blocks.module");
const contacts_module_1 = require("./contacts/contacts.module");
const websocket_module_1 = require("./websocket/websocket.module");
const presence_module_1 = require("./presence/presence.module");
const chats_module_1 = require("./chats/chats.module");
const messages_module_1 = require("./messages/messages.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(request_context_middleware_1.RequestContextMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60,
                    limit: 5,
                },
            ]),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            common_module_1.CommonModule,
            sessions_module_1.SessionsModule,
            logging_module_1.LoggingModule,
            mail_module_1.MailModule,
            redis_module_1.RedisModule,
            media_module_1.MediaModule,
            moderation_module_1.ModerationModule,
            settings_module_1.SettingsModule,
            blocks_module_1.BlocksModule,
            contacts_module_1.ContactsModule,
            websocket_module_1.WebsocketModule,
            presence_module_1.PresenceModule,
            chats_module_1.ChatsModule,
            messages_module_1.MessagesModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: request_context_interceptor_1.RequestContextInterceptor,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map