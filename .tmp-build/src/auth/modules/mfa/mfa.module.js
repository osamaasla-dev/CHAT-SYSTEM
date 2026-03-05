"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MfaModule = void 0;
const common_1 = require("@nestjs/common");
const create_mfa_challenge_service_1 = require("./services/create-mfa-challenge.service");
const verify_mfa_challenge_service_1 = require("./services/verify-mfa-challenge.service");
const mfa_logging_service_1 = require("./services/mfa-logging.service");
const mail_module_1 = require("src/mail/mail.module");
const redis_module_1 = require("src/redis/redis.module");
const common_module_1 = require("src/common/common.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const token_module_1 = require("../token/token.module");
const users_module_1 = require("src/users/users.module");
const logging_module_1 = require("src/logging/logging.module");
const mfa_controller_1 = require("./mfa.controller");
let MfaModule = class MfaModule {
};
exports.MfaModule = MfaModule;
exports.MfaModule = MfaModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mail_module_1.MailModule,
            redis_module_1.RedisModule,
            common_module_1.CommonModule,
            sessions_module_1.SessionsModule,
            token_module_1.TokenModule,
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            logging_module_1.LoggingModule,
        ],
        providers: [
            create_mfa_challenge_service_1.CreateMfaChallengeService,
            verify_mfa_challenge_service_1.VerifyMfaChallengeService,
            mfa_logging_service_1.MfaLoggingService,
        ],
        controllers: [mfa_controller_1.MfaController],
    })
], MfaModule);
//# sourceMappingURL=mfa.module.js.map