"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordModule = void 0;
const common_1 = require("@nestjs/common");
const password_logging_service_1 = require("./services/password-logging.service");
const change_password_service_1 = require("./services/change-password.service");
const request_reset_password_service_1 = require("./services/request-reset-password.service");
const reset_password_service_1 = require("./services/reset-password.service");
const users_module_1 = require("src/users/users.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const common_module_1 = require("src/common/common.module");
const mail_module_1 = require("src/mail/mail.module");
const logging_module_1 = require("src/logging/logging.module");
const password_controller_1 = require("./password.controller");
const auth_module_1 = require("src/auth/auth.module");
let PasswordModule = class PasswordModule {
};
exports.PasswordModule = PasswordModule;
exports.PasswordModule = PasswordModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => auth_module_1.AuthModule),
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            sessions_module_1.SessionsModule,
            common_module_1.CommonModule,
            mail_module_1.MailModule,
            logging_module_1.LoggingModule,
        ],
        providers: [
            password_logging_service_1.PasswordLoggingService,
            change_password_service_1.ChangePasswordService,
            request_reset_password_service_1.RequestPasswordResetService,
            reset_password_service_1.ResetPasswordService,
        ],
        controllers: [password_controller_1.PasswordController],
    })
], PasswordModule);
//# sourceMappingURL=password.module.js.map