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
exports.PasswordController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const client_1 = require("@prisma/client");
const rate_limit_constants_1 = require("./constants/rate-limit.constants");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const roles_decorator_1 = require("src/auth/decorators/roles.decorator");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const roles_guard_1 = require("src/auth/guards/roles.guard");
const change_password_dto_1 = require("./dto/change-password.dto");
const request_password_reset_dto_1 = require("./dto/request-password-reset.dto");
const reset_password_dto_1 = require("./dto/reset-password.dto");
const change_password_service_1 = require("./services/change-password.service");
const request_reset_password_service_1 = require("./services/request-reset-password.service");
const reset_password_service_1 = require("./services/reset-password.service");
let PasswordController = class PasswordController {
    changePasswordService;
    requestPasswordResetService;
    resetPasswordService;
    constructor(changePasswordService, requestPasswordResetService, resetPasswordService) {
        this.changePasswordService = changePasswordService;
        this.requestPasswordResetService = requestPasswordResetService;
        this.resetPasswordService = resetPasswordService;
    }
    async changePassword(user, dto) {
        return this.changePasswordService.execute({
            userId: user.id,
            sessionId: user.sessionId ?? null,
            currentPassword: dto.currentPassword,
            newPassword: dto.newPassword,
        });
    }
    async requestPasswordReset(dto) {
        return this.requestPasswordResetService.execute(dto.email);
    }
    async resetPassword(dto) {
        return this.resetPasswordService.execute(dto.token, dto.password);
    }
};
exports.PasswordController = PasswordController;
__decorate([
    (0, common_1.Patch)('password/change'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_password_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Patch)('password/reset/request'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET.windowSeconds,
            limit: rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET.limit,
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [request_password_reset_dto_1.RequestPasswordResetDto]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "requestPasswordReset", null);
__decorate([
    (0, common_1.Post)('password/reset'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET.windowSeconds,
            limit: rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET.limit,
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reset_password_dto_1.ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "resetPassword", null);
exports.PasswordController = PasswordController = __decorate([
    (0, common_1.Controller)('auth'),
    (0, throttler_1.Throttle)({ default: { ttl: 60, limit: 5 } }),
    __metadata("design:paramtypes", [change_password_service_1.ChangePasswordService,
        request_reset_password_service_1.RequestPasswordResetService,
        reset_password_service_1.ResetPasswordService])
], PasswordController);
//# sourceMappingURL=password.controller.js.map