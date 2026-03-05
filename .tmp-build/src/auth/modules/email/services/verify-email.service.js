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
var VerifyEmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerifyEmailService = void 0;
const common_1 = require("@nestjs/common");
const email_logging_service_1 = require("./email-logging.service");
const session_security_service_1 = require("src/sessions/services/session-security.service");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
const request_context_service_1 = require("src/common/services/request-context.service");
const config_1 = require("@nestjs/config");
const frontend_redirect_service_1 = require("src/common/services/frontend-redirect.service");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
const privacy_service_1 = require("src/settings/features/privacy/privacy.service");
const notifications_settings_service_1 = require("src/settings/features/notifications/notifications-settings.service");
let VerifyEmailService = VerifyEmailService_1 = class VerifyEmailService {
    userAuthEmailService;
    emailLoggingService;
    sessionSecurityService;
    sessionRevocationService;
    requestContextService;
    configService;
    frontendRedirectService;
    privacyService;
    notificationsSettingsService;
    logger = new common_1.Logger(VerifyEmailService_1.name);
    constructor(userAuthEmailService, emailLoggingService, sessionSecurityService, sessionRevocationService, requestContextService, configService, frontendRedirectService, privacyService, notificationsSettingsService) {
        this.userAuthEmailService = userAuthEmailService;
        this.emailLoggingService = emailLoggingService;
        this.sessionSecurityService = sessionSecurityService;
        this.sessionRevocationService = sessionRevocationService;
        this.requestContextService = requestContextService;
        this.configService = configService;
        this.frontendRedirectService = frontendRedirectService;
        this.privacyService = privacyService;
        this.notificationsSettingsService = notificationsSettingsService;
    }
    async execute(token, response, request) {
        const frontendRedirectUrl = this.configService.get('FRONTEND_EMAIL_REDIRECT_URL');
        if (!token) {
            this.logger.warn('Verification token is required');
            await this.emailLoggingService.emailVerificationFailed('', 'MISSING_TOKEN');
            this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'MISSING_TOKEN');
            return;
        }
        const digest = (0, crypto_hash_1.cryptoHash)(token);
        const user = await this.userAuthEmailService.findByVerificationTokenDigest(digest);
        if (!user) {
            this.logger.warn('Invalid verification token');
            await this.emailLoggingService.emailVerificationFailed('', 'INVALID_TOKEN');
            this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'INVALID_TOKEN');
            return;
        }
        if (user.emailVerifiedAt && !user.pendingEmail) {
            this.logger.warn('Email already verified');
            await this.emailLoggingService.emailVerificationFailed(user.email, 'EMAIL_ALREADY_VERIFIED');
            this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'EMAIL_ALREADY_VERIFIED');
            return;
        }
        if (user.emailVerificationExpiresAt &&
            user.emailVerificationExpiresAt.getTime() < Date.now()) {
            this.logger.warn('Verification token has expired');
            await this.emailLoggingService.emailVerificationFailed(user.email, 'EXPIRED_TOKEN');
            this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'EXPIRED_TOKEN');
            return;
        }
        const isPendingEmailChange = Boolean(user.pendingEmail);
        let activeSessionId = null;
        if (isPendingEmailChange) {
            const refreshToken = request?.cookies?.refresh_token;
            if (refreshToken) {
                try {
                    const sessionContext = this.requestContextService.snapshot();
                    const { session } = await this.sessionSecurityService.validateRefreshToken(refreshToken, sessionContext);
                    activeSessionId = session.id;
                }
                catch (error) {
                    this.logger.warn('Failed to validate refresh token when verifying pending email', error);
                    await this.emailLoggingService.emailVerificationFailed(user.email, 'SESSION_ERROR');
                    this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'SESSION_ERROR');
                    return;
                }
            }
        }
        const oldEmail = user.email;
        await this.userAuthEmailService.markEmailVerified(user.id);
        await this.privacyService.ensureSettingsForUser(user.id);
        await this.notificationsSettingsService.ensureSettingsForUser(user.id);
        if (isPendingEmailChange) {
            if (activeSessionId) {
                await this.sessionRevocationService.revokeAllOtherSessions(user.id, activeSessionId);
            }
            else {
                await this.sessionRevocationService.revokeAllSessionsForUser(user.id);
            }
            await this.emailLoggingService.emailChangeCompleted(user.id, oldEmail, user.pendingEmail);
        }
        else {
            await this.emailLoggingService.emailVerified(user.id, user.email);
        }
        this.frontendRedirectService.redirect(response, frontendRedirectUrl, 'SUCCESS');
        return;
    }
};
exports.VerifyEmailService = VerifyEmailService;
exports.VerifyEmailService = VerifyEmailService = VerifyEmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_auth_email_service_1.UserAuthEmailService,
        email_logging_service_1.EmailLoggingService,
        session_security_service_1.SessionSecurityService,
        session_revocation_service_1.SessionRevocationService,
        request_context_service_1.RequestContextService,
        config_1.ConfigService,
        frontend_redirect_service_1.FrontendRedirectService,
        privacy_service_1.PrivacyService,
        notifications_settings_service_1.NotificationsSettingsService])
], VerifyEmailService);
//# sourceMappingURL=verify-email.service.js.map