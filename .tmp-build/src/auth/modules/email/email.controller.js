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
exports.EmailController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const client_1 = require("@prisma/client");
const rate_limit_constants_1 = require("./constants/rate-limit.constants");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const roles_decorator_1 = require("src/auth/decorators/roles.decorator");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const roles_guard_1 = require("src/auth/guards/roles.guard");
const change_email_dto_1 = require("./dto/change-email.dto");
const change_email_service_1 = require("./services/change-email.service");
const verify_email_service_1 = require("./services/verify-email.service");
let EmailController = class EmailController {
    changeEmailService;
    verifyEmailService;
    constructor(changeEmailService, verifyEmailService) {
        this.changeEmailService = changeEmailService;
        this.verifyEmailService = verifyEmailService;
    }
    async changeEmail(user, dto) {
        return await this.changeEmailService.execute({
            userId: user.id,
            newEmail: dto.newEmail,
        });
    }
    async verifyEmail(request, token, response) {
        return await this.verifyEmailService.execute(token, response, request);
    }
};
exports.EmailController = EmailController;
__decorate([
    (0, common_1.Patch)('email/change'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.USER),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_email_dto_1.ChangeEmailDto]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "changeEmail", null);
__decorate([
    (0, common_1.Get)('email/verify'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.EMAIL_RATE_LIMITS.VERIFY_EMAIL.windowSeconds,
            limit: rate_limit_constants_1.EMAIL_RATE_LIMITS.VERIFY_EMAIL.limit,
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('token')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "verifyEmail", null);
exports.EmailController = EmailController = __decorate([
    (0, common_1.Controller)('auth'),
    (0, throttler_1.Throttle)({ default: { ttl: 60, limit: 5 } }),
    __metadata("design:paramtypes", [change_email_service_1.ChangeEmailService,
        verify_email_service_1.VerifyEmailService])
], EmailController);
//# sourceMappingURL=email.controller.js.map