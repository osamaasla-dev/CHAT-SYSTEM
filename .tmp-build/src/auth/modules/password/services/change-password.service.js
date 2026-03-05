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
var ChangePasswordService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangePasswordService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const user_auth_password_service_1 = require("src/users/features/credentials/user-auth-password.service");
const password_logging_service_1 = require("./password-logging.service");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
let ChangePasswordService = ChangePasswordService_1 = class ChangePasswordService {
    userAuthPasswordService;
    sessionRevocationService;
    passwordLoggingService;
    rateLimitService;
    logger = new common_1.Logger(ChangePasswordService_1.name);
    constructor(userAuthPasswordService, sessionRevocationService, passwordLoggingService, rateLimitService) {
        this.userAuthPasswordService = userAuthPasswordService;
        this.sessionRevocationService = sessionRevocationService;
        this.passwordLoggingService = passwordLoggingService;
        this.rateLimitService = rateLimitService;
    }
    async execute(params) {
        const { userId, sessionId, currentPassword, newPassword } = params;
        this.logger.log('Change password started');
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_CHANGE;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `userId=${userId}`,
        });
        try {
            await this.userAuthPasswordService.changePassword(userId, currentPassword, newPassword);
            if (sessionId) {
                this.logger.log('Revoking all other sessions');
                await this.sessionRevocationService.revokeAllOtherSessions(userId, sessionId);
            }
            else {
                this.logger.log('Revoking all sessions');
                await this.sessionRevocationService.revokeAllSessionsForUser(userId);
            }
            await this.passwordLoggingService.passwordChanged(userId);
            return { message: 'Password updated successfully' };
        }
        catch (error) {
            await this.passwordLoggingService.passwordChangeFailed(userId, error.message);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.ChangePasswordService = ChangePasswordService;
exports.ChangePasswordService = ChangePasswordService = ChangePasswordService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_auth_password_service_1.UserAuthPasswordService,
        session_revocation_service_1.SessionRevocationService,
        password_logging_service_1.PasswordLoggingService,
        rate_limit_service_1.RateLimitService])
], ChangePasswordService);
//# sourceMappingURL=change-password.service.js.map