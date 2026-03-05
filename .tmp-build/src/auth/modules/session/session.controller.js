"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const client_1 = require("@prisma/client");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const roles_decorator_1 = require("src/auth/decorators/roles.decorator");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const roles_guard_1 = require("src/auth/guards/roles.guard");
const introspect_token_service_1 = require("./services/introspect-token.service");
const logout_all_devices_service_1 = require("./services/logout-all-devices.service");
const logout_service_1 = require("./services/logout.service");
const refresh_tokens_service_1 = require("./services/refresh-tokens.service");
const revoke_session_service_1 = require("./services/revoke-session.service");
const rate_limit_constants_1 = require("./constants/rate-limit.constants");
const session_query_service_1 = require("src/sessions/services/session-query.service");
let SessionController = class SessionController {
    introspectTokenService;
    refreshTokensService;
    logoutService;
    logoutAllDevicesService;
    sessionQueryService;
    revokeSessionService;
    constructor(introspectTokenService, refreshTokensService, logoutService, logoutAllDevicesService, sessionQueryService, revokeSessionService) {
        this.introspectTokenService = introspectTokenService;
        this.refreshTokensService = refreshTokensService;
        this.logoutService = logoutService;
        this.logoutAllDevicesService = logoutAllDevicesService;
        this.sessionQueryService = sessionQueryService;
        this.revokeSessionService = revokeSessionService;
    }
    async introspectToken(request) {
        return this.introspectTokenService.execute(request);
    }
    async refreshTokens(request, response) {
        return this.refreshTokensService.execute(request, response);
    }
    async logout(request) {
        return this.logoutService.execute(request);
    }
    async logoutFromAllDevices(request) {
        return this.logoutAllDevicesService.execute(request);
    }
    async getSessions(user) {
        return this.sessionQueryService.getSessionsForUser(user.id);
    }
    async revokeSession(request, sessionId) {
        return this.revokeSessionService.execute(request, sessionId);
    }
};
exports.SessionController = SessionController;
__decorate([
    (0, common_1.Post)('token/introspect'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.SESSION_RATE_LIMITS.INTROSPECTION.windowSeconds,
            limit: rate_limit_constants_1.SESSION_RATE_LIMITS.INTROSPECTION.limit,
        },
    }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "introspectToken", null);
__decorate([
    (0, common_1.Post)('refresh'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.SESSION_RATE_LIMITS.REFRESH.windowSeconds,
            limit: rate_limit_constants_1.SESSION_RATE_LIMITS.REFRESH.limit,
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "refreshTokens", null);
__decorate([
    (0, common_1.Post)('logout'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "logout", null);
__decorate([
    (0, common_1.Post)('logout/all'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "logoutFromAllDevices", null);
__decorate([
    (0, common_1.Get)('sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "getSessions", null);
__decorate([
    (0, common_1.Post)('sessions/:sessionId/revoke'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SessionController.prototype, "revokeSession", null);
exports.SessionController = SessionController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [introspect_token_service_1.IntrospectTokenService,
        refresh_tokens_service_1.RefreshTokensService,
        logout_service_1.LogoutService,
        logout_all_devices_service_1.LogoutAllDevicesService,
        session_query_service_1.SessionQueryService,
        revoke_session_service_1.RevokeSessionService])
], SessionController);
//# sourceMappingURL=session.controller.js.map