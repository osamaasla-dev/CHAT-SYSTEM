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
var ChangeEmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangeEmailService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const email_logging_service_1 = require("./email-logging.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const mail_service_1 = require("src/mail/mail.service");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
let ChangeEmailService = ChangeEmailService_1 = class ChangeEmailService {
    usersService;
    userAuthEmailService;
    emailLoggingService;
    rateLimitService;
    mailService;
    logger = new common_1.Logger(ChangeEmailService_1.name);
    constructor(usersService, userAuthEmailService, emailLoggingService, rateLimitService, mailService) {
        this.usersService = usersService;
        this.userAuthEmailService = userAuthEmailService;
        this.emailLoggingService = emailLoggingService;
        this.rateLimitService = rateLimitService;
        this.mailService = mailService;
    }
    async execute(params) {
        const { userId, newEmail } = params;
        if (!newEmail) {
            this.logger.warn('New email is required');
            await this.emailLoggingService.emailChangeFailed(userId, newEmail, 'NEW_EMAIL_REQUIRED');
            throw new common_1.BadRequestException('EMAIL_REQUIRED');
        }
        const user = await this.usersService.findById(userId);
        if (!user) {
            this.logger.warn('User not found');
            await this.emailLoggingService.emailChangeFailed(userId, newEmail, 'USER_NOT_FOUND');
            throw new common_1.BadRequestException('USER_NOT_FOUND');
        }
        this.logger.log('Change email started');
        if (user.email === newEmail) {
            await this.emailLoggingService.emailChangeFailed(userId, newEmail, 'EMAIL_SAME_AS_CURRENT');
            throw new common_1.BadRequestException('EMAIL_SAME');
        }
        const existingUser = await this.usersService.findByEmail(newEmail);
        if (existingUser) {
            this.logger.warn('Email already in use');
            await this.emailLoggingService.emailChangeFailed(userId, newEmail, 'EMAIL_ALREADY_IN_USE');
            throw new common_1.BadRequestException('EMAIL_USED');
        }
        const pendingEmailOwner = await this.usersService.findByPendingEmail(newEmail);
        if (pendingEmailOwner && pendingEmailOwner?.id !== userId) {
            this.logger.warn('Email already pending verification');
            await this.emailLoggingService.emailChangeFailed(userId, newEmail, 'EMAIL_ALREADY_PENDING_FOR_ANOTHER_USER');
            throw new common_1.BadRequestException('EMAIL_USED');
        }
        const { limit, windowSeconds, keyPrefix } = rate_limit_constants_1.EMAIL_RATE_LIMITS.CHANGE_EMAIL;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `userId=${user.id} newEmail=${newEmail}`,
        });
        try {
            const { digest, expiresAt } = await this.mailService.sendVerificationEmail({
                to: newEmail,
                userName: user.name,
            });
            await this.userAuthEmailService.changeEmail(user.id, {
                pendingEmail: newEmail,
                verificationDigest: digest,
                verificationExpiresAt: expiresAt,
            });
            await this.emailLoggingService.emailChangeRequested(userId, newEmail);
        }
        catch (error) {
            await this.emailLoggingService.emailChangeFailed(user.id, newEmail, error.message);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.ChangeEmailService = ChangeEmailService;
exports.ChangeEmailService = ChangeEmailService = ChangeEmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        user_auth_email_service_1.UserAuthEmailService,
        email_logging_service_1.EmailLoggingService,
        rate_limit_service_1.RateLimitService,
        mail_service_1.MailService])
], ChangeEmailService);
//# sourceMappingURL=change-email.service.js.map