"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ResetPasswordService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResetPasswordService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const user_auth_password_service_1 = require("src/users/features/credentials/user-auth-password.service");
const password_logging_service_1 = require("./password-logging.service");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
let ResetPasswordService = ResetPasswordService_1 = class ResetPasswordService {
    rateLimitService;
    userAuthPasswordService;
    passwordLoggingService;
    sessionRevocationService;
    logger = new common_1.Logger(ResetPasswordService_1.name);
    constructor(rateLimitService, userAuthPasswordService, passwordLoggingService, sessionRevocationService) {
        this.rateLimitService = rateLimitService;
        this.userAuthPasswordService = userAuthPasswordService;
        this.passwordLoggingService = passwordLoggingService;
        this.sessionRevocationService = sessionRevocationService;
    }
    async execute(token, password) {
        this.logger.log('Reset password started');
        if (!token) {
            this.logger.warn('Reset token is required');
            await this.passwordLoggingService.passwordResetFailed('', 'TOKEN_REQUIRED');
            throw new common_1.BadRequestException('INVALID_TOKEN');
        }
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: token,
            limit,
            windowSeconds,
            logContext: 'reset-password',
        });
        const digest = (0, crypto_hash_1.cryptoHash)(token);
        const user = await this.userAuthPasswordService.findByResetPasswordTokenDigest(digest);
        if (!user || !user.resetPasswordExpiresAt) {
            this.logger.warn('Invalid reset token');
            await this.passwordLoggingService.passwordResetFailed('', 'INVALID_TOKEN');
            throw new common_1.BadRequestException('INVALID_TOKEN');
        }
        if (user.resetPasswordExpiresAt.getTime() < Date.now()) {
            this.logger.warn('Reset token has expired');
            await this.userAuthPasswordService.clearResetPasswordToken(user.id);
            await this.passwordLoggingService.passwordResetFailed(user.email, 'TOKEN_EXPIRED');
            throw new common_1.BadRequestException('INVALID_TOKEN');
        }
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            await this.userAuthPasswordService.updatePassword(user.id, hashedPassword);
            await this.userAuthPasswordService.clearResetPasswordToken(user.id);
            await this.sessionRevocationService.revokeAllSessionsForUser(user.id);
            await this.passwordLoggingService.passwordResetCompleted(user.id);
            return { message: 'Password reset successfully' };
        }
        catch (error) {
            await this.passwordLoggingService.passwordResetFailed(user.email, error.message);
            throw error;
        }
    }
};
exports.ResetPasswordService = ResetPasswordService;
exports.ResetPasswordService = ResetPasswordService = ResetPasswordService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [rate_limit_service_1.RateLimitService,
        user_auth_password_service_1.UserAuthPasswordService,
        password_logging_service_1.PasswordLoggingService,
        session_revocation_service_1.SessionRevocationService])
], ResetPasswordService);
//# sourceMappingURL=reset-password.service.js.map