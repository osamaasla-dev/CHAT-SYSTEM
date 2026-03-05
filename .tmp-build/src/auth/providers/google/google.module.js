"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleModule = void 0;
const common_1 = require("@nestjs/common");
const google_service_1 = require("./google.service");
const google_init_service_1 = require("./services/google-init.service");
const redis_module_1 = require("src/redis/redis.module");
const config_1 = require("@nestjs/config");
const google_controller_1 = require("./google.controller");
const google_callback_service_1 = require("./services/google-callback.service");
const auth_provider_repository_1 = require("./repository/auth-provider.repository");
const google_oauth_service_1 = require("./services/google-oauth.service");
const google_user_resolver_service_1 = require("./services/google-user-resolver.service");
const google_user_status_service_1 = require("./services/google-user-status.service");
const google_provider_record_service_1 = require("./services/google-provider-record.service");
const google_user_creation_service_1 = require("./services/google-user-creation.service");
const prisma_module_1 = require("src/prisma/prisma.module");
const users_module_1 = require("src/users/users.module");
const common_module_1 = require("src/common/common.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const google_logging_service_1 = require("./services/google-logging.service");
const logging_module_1 = require("src/logging/logging.module");
const token_module_1 = require("src/auth/modules/token/token.module");
const privacy_module_1 = require("src/settings/features/privacy/privacy.module");
const notifications_settings_module_1 = require("src/settings/features/notifications/notifications-settings.module");
let GoogleModule = class GoogleModule {
};
exports.GoogleModule = GoogleModule;
exports.GoogleModule = GoogleModule = __decorate([
    (0, common_1.Module)({
        imports: [
            users_module_1.UsersModule,
            config_1.ConfigModule,
            redis_module_1.RedisModule,
            prisma_module_1.PrismaModule,
            token_module_1.TokenModule,
            common_module_1.CommonModule,
            sessions_module_1.SessionsModule,
            logging_module_1.LoggingModule,
            privacy_module_1.PrivacyModule,
            notifications_settings_module_1.NotificationsSettingsModule,
        ],
        providers: [
            google_service_1.GoogleService,
            google_init_service_1.GoogleInitService,
            google_callback_service_1.GoogleCallbackService,
            google_oauth_service_1.GoogleOAuthService,
            google_user_resolver_service_1.GoogleUserResolverService,
            auth_provider_repository_1.AuthProviderRepository,
            google_logging_service_1.GoogleLoggingService,
            google_user_status_service_1.GoogleUserStatusService,
            google_provider_record_service_1.GoogleProviderRecordService,
            google_user_creation_service_1.GoogleUserCreationService,
        ],
        exports: [google_service_1.GoogleService, auth_provider_repository_1.AuthProviderRepository],
        controllers: [google_controller_1.GoogleController],
    })
], GoogleModule);
//# sourceMappingURL=google.module.js.map