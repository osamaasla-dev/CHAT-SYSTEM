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
var LoginService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
const account_logging_service_1 = require("./account-logging.service");
const common_2 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const request_context_service_1 = require("src/common/services/request-context.service");
const redis_service_1 = require("src/redis/redis.service");
const mfa_utils_1 = require("src/auth/modules/mfa/utils/mfa-utils");
const mfa_constants_1 = require("../../mfa/constants/mfa.constants");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
let LoginService = LoginService_1 = class LoginService {
    userAuthEmailService;
    accountLoggingService;
    rateLimitService;
    requestContextService;
    redisService;
    configService;
    logger = new common_2.Logger(LoginService_1.name);
    constructor(userAuthEmailService, accountLoggingService, rateLimitService, requestContextService, redisService, configService) {
        this.userAuthEmailService = userAuthEmailService;
        this.accountLoggingService = accountLoggingService;
        this.rateLimitService = rateLimitService;
        this.requestContextService = requestContextService;
        this.redisService = redisService;
        this.configService = configService;
    }
    async execute(params) {
        this.logger.log('Login started');
        const { email, password, response } = params;
        const sessionContext = this.requestContextService.snapshot();
        await this.accountLoggingService.loginStarted(email);
        const { limit, windowSeconds, keyPrefix } = rate_limit_constants_1.ACCOUNT_RATE_LIMITS.LOGIN;
        const { key: loginRateLimitKey } = await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: email,
            limit,
            windowSeconds,
        });
        const user = await this.userAuthEmailService.findByEmail(email);
        if (!user) {
            await this.accountLoggingService.loginFailed(email, 'USER_NOT_FOUND');
            throw new common_1.UnauthorizedException('INVALID_CREDIENTIALS');
        }
        if (user.status === 'BANNED') {
            await this.accountLoggingService.loginFailed(email, 'USER_BANNED');
            throw new common_1.BadRequestException('BANNED');
        }
        if (!user.emailVerifiedAt || user.status !== 'ACTIVE') {
            await this.accountLoggingService.loginFailed(email, 'EMAIL_NOT_VERIFIED');
            throw new common_1.BadRequestException('NOT_VERIFIED');
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password || '');
        if (!isPasswordMatch) {
            await this.accountLoggingService.loginFailed(email, 'INVALID_PASSWORD');
            throw new common_1.BadRequestException('INVALID_CREDIENTIALS');
        }
        const { rawToken: tempSessionId, digest: hashedTempSessionId } = (0, crypto_hash_1.generateToken)();
        const tempSessionPayload = {
            id: user.id,
            email: user.email,
            role: user.role,
            loginRateLimitKey,
            sessionContext,
        };
        await this.redisService.set(hashedTempSessionId, tempSessionPayload, mfa_constants_1.MFA_TEMP_SESSION_TTL_SECONDS);
        (0, mfa_utils_1.setCookie)(mfa_utils_1.MFA_TEMP_SESSION_COOKIE, tempSessionId, response, this.configService, mfa_constants_1.MFA_TEMP_SESSION_TTL_SECONDS);
        await this.accountLoggingService.mfaRequired(user.id, user.email);
        this.logger.log(`Temporary MFA session issued for user ${user.id}`);
        return {
            mfa_required: true,
        };
    }
};
exports.LoginService = LoginService;
exports.LoginService = LoginService = LoginService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_auth_email_service_1.UserAuthEmailService,
        account_logging_service_1.AccountLoggingService,
        rate_limit_service_1.RateLimitService,
        request_context_service_1.RequestContextService,
        redis_service_1.RedisService,
        config_1.ConfigService])
], LoginService);
//# sourceMappingURL=login.service.js.map