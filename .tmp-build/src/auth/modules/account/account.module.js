"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountModule = void 0;
const common_1 = require("@nestjs/common");
const signup_service_1 = require("./services/signup.service");
const login_service_1 = require("./services/login.service");
const account_logging_service_1 = require("./services/account-logging.service");
const users_module_1 = require("src/users/users.module");
const common_module_1 = require("src/common/common.module");
const redis_module_1 = require("src/redis/redis.module");
const logging_module_1 = require("src/logging/logging.module");
const mail_module_1 = require("src/mail/mail.module");
const account_controller_1 = require("./account.controller");
let AccountModule = class AccountModule {
};
exports.AccountModule = AccountModule;
exports.AccountModule = AccountModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            common_module_1.CommonModule,
            redis_module_1.RedisModule,
            logging_module_1.LoggingModule,
            mail_module_1.MailModule,
        ],
        providers: [signup_service_1.SignupService, login_service_1.LoginService, account_logging_service_1.AccountLoggingService],
        controllers: [account_controller_1.AccountController],
    })
], AccountModule);
//# sourceMappingURL=account.module.js.map