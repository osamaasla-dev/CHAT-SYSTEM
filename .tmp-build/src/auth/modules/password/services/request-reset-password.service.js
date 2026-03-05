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
var RequestPasswordResetService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestPasswordResetService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
const mail_service_1 = require("src/mail/mail.service");
const user_auth_password_service_1 = require("src/users/features/credentials/user-auth-password.service");
const password_logging_service_1 = require("./password-logging.service");
let RequestPasswordResetService = RequestPasswordResetService_1 = class RequestPasswordResetService {
    rateLimitService;
    userAuthEmailService;
    userAuthPasswordService;
    mailService;
    passwordLoggingService;
    logger = new common_1.Logger(RequestPasswordResetService_1.name);
    constructor(rateLimitService, userAuthEmailService, userAuthPasswordService, mailService, passwordLoggingService) {
        this.rateLimitService = rateLimitService;
        this.userAuthEmailService = userAuthEmailService;
        this.userAuthPasswordService = userAuthPasswordService;
        this.mailService = mailService;
        this.passwordLoggingService = passwordLoggingService;
    }
    async execute(email) {
        this.logger.log('Request password reset started');
        const { limit, windowSeconds, keyPrefix } = rate_limit_constants_1.PASSWORD_RATE_LIMITS.PASSWORD_RESET_REQUEST;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: email,
            limit,
            windowSeconds,
            logContext: `email=${email}`,
        });
        const user = await this.userAuthEmailService.findByEmail(email);
        if (!user) {
            this.logger.warn('User not found');
            await this.passwordLoggingService.passwordResetFailed(email, 'USER_NOT_FOUND');
            throw new common_1.BadRequestException('INVALID_EMAIL');
        }
        const { digest, expiresAt } = await this.mailService.sendPasswordResetEmail({
            to: user.email,
            userName: user.name,
        });
        await this.userAuthPasswordService.setResetPasswordToken({
            userId: user.id,
            digest,
            expiresAt,
        });
        await this.passwordLoggingService.passwordResetRequested(user.id, user.email);
        return { message: 'Password reset email sent' };
    }
};
exports.RequestPasswordResetService = RequestPasswordResetService;
exports.RequestPasswordResetService = RequestPasswordResetService = RequestPasswordResetService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [rate_limit_service_1.RateLimitService,
        user_auth_email_service_1.UserAuthEmailService,
        user_auth_password_service_1.UserAuthPasswordService,
        mail_service_1.MailService,
        password_logging_service_1.PasswordLoggingService])
], RequestPasswordResetService);
//# sourceMappingURL=request-reset-password.service.js.map