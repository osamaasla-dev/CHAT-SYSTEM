"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthSessionModule = void 0;
const common_1 = require("@nestjs/common");
const common_module_1 = require("src/common/common.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const token_module_1 = require("../token/token.module");
const users_module_1 = require("src/users/users.module");
const logging_module_1 = require("src/logging/logging.module");
const session_logging_service_1 = require("./services/session-logging.service");
const logout_service_1 = require("./services/logout.service");
const logout_all_devices_service_1 = require("./services/logout-all-devices.service");
const refresh_tokens_service_1 = require("./services/refresh-tokens.service");
const introspect_token_service_1 = require("./services/introspect-token.service");
const session_controller_1 = require("./session.controller");
const revoke_session_service_1 = require("./services/revoke-session.service");
const auth_module_1 = require("src/auth/auth.module");
let AuthSessionModule = class AuthSessionModule {
};
exports.AuthSessionModule = AuthSessionModule;
exports.AuthSessionModule = AuthSessionModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => auth_module_1.AuthModule),
            common_module_1.CommonModule,
            sessions_module_1.SessionsModule,
            token_module_1.TokenModule,
            users_module_1.UsersModule,
            logging_module_1.LoggingModule,
        ],
        providers: [
            session_logging_service_1.SessionLoggingService,
            logout_service_1.LogoutService,
            logout_all_devices_service_1.LogoutAllDevicesService,
            refresh_tokens_service_1.RefreshTokensService,
            introspect_token_service_1.IntrospectTokenService,
            revoke_session_service_1.RevokeSessionService,
        ],
        controllers: [session_controller_1.SessionController],
    })
], AuthSessionModule);
//# sourceMappingURL=auth-session.module.js.map