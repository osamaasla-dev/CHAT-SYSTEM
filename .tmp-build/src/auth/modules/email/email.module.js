"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailModule = void 0;
const common_1 = require("@nestjs/common");
const verify_email_service_1 = require("./services/verify-email.service");
const change_email_service_1 = require("./services/change-email.service");
const email_logging_service_1 = require("./services/email-logging.service");
const users_module_1 = require("src/users/users.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const common_module_1 = require("src/common/common.module");
const mail_module_1 = require("src/mail/mail.module");
const logging_module_1 = require("src/logging/logging.module");
const email_controller_1 = require("./email.controller");
const auth_module_1 = require("../../auth.module");
const privacy_module_1 = require("src/settings/features/privacy/privacy.module");
const notifications_settings_module_1 = require("src/settings/features/notifications/notifications-settings.module");
let EmailModule = class EmailModule {
};
exports.EmailModule = EmailModule;
exports.EmailModule = EmailModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => auth_module_1.AuthModule),
            users_module_1.UsersModule,
            sessions_module_1.SessionsModule,
            common_module_1.CommonModule,
            mail_module_1.MailModule,
            logging_module_1.LoggingModule,
            privacy_module_1.PrivacyModule,
            notifications_settings_module_1.NotificationsSettingsModule,
        ],
        providers: [verify_email_service_1.VerifyEmailService, change_email_service_1.ChangeEmailService, email_logging_service_1.EmailLoggingService],
        controllers: [email_controller_1.EmailController],
    })
], EmailModule);
//# sourceMappingURL=email.module.js.map