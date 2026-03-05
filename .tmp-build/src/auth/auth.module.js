"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const jwt_session_guard_1 = require("./guards/jwt-session.guard");
const jwt_auth_guard_1 = require("./guards/jwt-auth.guard");
const roles_guard_1 = require("./guards/roles.guard");
const passport_1 = require("@nestjs/passport");
const account_module_1 = require("./modules/account/account.module");
const email_module_1 = require("./modules/email/email.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const mfa_module_1 = require("./modules/mfa/mfa.module");
const password_module_1 = require("./modules/password/password.module");
const auth_session_module_1 = require("./modules/session/auth-session.module");
const prisma_module_1 = require("src/prisma/prisma.module");
const google_module_1 = require("./providers/google/google.module");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            sessions_module_1.SessionsModule,
            passport_1.PassportModule,
            google_module_1.GoogleModule,
            account_module_1.AccountModule,
            mfa_module_1.MfaModule,
            password_module_1.PasswordModule,
            email_module_1.EmailModule,
            auth_session_module_1.AuthSessionModule,
        ],
        providers: [jwt_strategy_1.JwtStrategy, jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard],
        exports: [jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map