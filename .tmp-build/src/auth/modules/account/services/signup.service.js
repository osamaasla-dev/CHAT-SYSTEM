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
var SignupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignupService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const mail_service_1 = require("src/mail/mail.service");
const client_1 = require("@prisma/client");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const account_logging_service_1 = require("./account-logging.service");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
const user_auth_account_service_1 = require("src/users/features/credentials/user-auth-account.service");
let SignupService = SignupService_1 = class SignupService {
    userAuthEmailService;
    userAuthAccountService;
    mailService;
    rateLimitService;
    accountLoggingService;
    logger = new common_1.Logger(SignupService_1.name);
    constructor(userAuthEmailService, userAuthAccountService, mailService, rateLimitService, accountLoggingService) {
        this.userAuthEmailService = userAuthEmailService;
        this.userAuthAccountService = userAuthAccountService;
        this.mailService = mailService;
        this.rateLimitService = rateLimitService;
        this.accountLoggingService = accountLoggingService;
    }
    async execute(params) {
        const { name, email, password } = params;
        await this.accountLoggingService.signupStarted(email, name);
        const { limit, windowSeconds, keyPrefix } = rate_limit_constants_1.ACCOUNT_RATE_LIMITS.SIGNUP;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: email,
            limit,
            windowSeconds,
            logContext: `email=${email}`,
        });
        this.logger.log('Signup flow started', email);
        const [existingUser, pendingEmailUser] = await Promise.all([
            this.userAuthEmailService.findByEmail(email),
            this.userAuthEmailService.findByPendingEmail(email),
        ]);
        if (pendingEmailUser) {
            this.logger.warn('Email is pending verification on another account', email);
            await this.accountLoggingService.signupFailed(email, 'EMAIL_EXISTS');
            throw new common_1.BadRequestException('EMAIL_EXISTS');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        if (existingUser) {
            if (existingUser.status !== client_1.UserStatus.PENDING) {
                this.logger.warn('User already exists', email);
                await this.accountLoggingService.signupFailed(email, 'USER_ALREADY_EXISTS');
                throw new common_1.BadRequestException('EMAIL_EXISTS');
            }
            const { digest, expiresAt } = await this.mailService.sendVerificationEmail({
                to: email,
                userName: name,
            });
            const refreshedUser = await this.userAuthAccountService.refreshPendingUser({
                userId: existingUser.id,
                name,
                hashedPassword,
                verificationDigest: digest,
                verificationExpiresAt: expiresAt,
            });
            await this.accountLoggingService.verificationEmailSent(refreshedUser.email, refreshedUser.id);
            this.logger.log('Pending signup refreshed and verification resent', refreshedUser.id);
            return {
                id: refreshedUser.id,
                email: refreshedUser.email,
                name: refreshedUser.name,
                role: refreshedUser.role,
            };
        }
        const username = await this.userAuthAccountService.generateUniqueUsername(name);
        const { digest, expiresAt } = await this.mailService.sendVerificationEmail({
            to: email,
            userName: name,
        });
        const user = await this.userAuthAccountService.createUser({
            name,
            username,
            email,
            password: hashedPassword,
            status: client_1.UserStatus.PENDING,
            emailVerificationToken: digest,
            emailVerificationExpiresAt: expiresAt,
            emailVerifiedAt: null,
        });
        await this.accountLoggingService.signupCompleted(user.id, user.email, user.name);
        await this.accountLoggingService.verificationEmailSent(user.email, user.id);
        this.logger.log('User created', user.id);
        this.logger.log('Verification email sent', user.id);
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        };
    }
};
exports.SignupService = SignupService;
exports.SignupService = SignupService = SignupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_auth_email_service_1.UserAuthEmailService,
        user_auth_account_service_1.UserAuthAccountService,
        mail_service_1.MailService,
        rate_limit_service_1.RateLimitService,
        account_logging_service_1.AccountLoggingService])
], SignupService);
//# sourceMappingURL=signup.service.js.map