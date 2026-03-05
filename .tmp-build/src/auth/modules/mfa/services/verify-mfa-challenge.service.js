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
var VerifyMfaChallengeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerifyMfaChallengeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_service_1 = require("src/redis/redis.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const mfa_utils_1 = require("../utils/mfa-utils");
const mfa_logging_service_1 = require("./mfa-logging.service");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
const user_auth_account_service_1 = require("src/users/features/credentials/user-auth-account.service");
const token_manager_service_1 = require("../../token/services/token-manager.service");
const session_lifecycle_service_1 = require("src/sessions/services/session-lifecycle.service");
let VerifyMfaChallengeService = VerifyMfaChallengeService_1 = class VerifyMfaChallengeService {
    redisService;
    rateLimitService;
    configService;
    sessionLifecycleService;
    tokenManager;
    mfaLoggingService;
    userAuthAccountService;
    logger = new common_1.Logger(VerifyMfaChallengeService_1.name);
    constructor(redisService, rateLimitService, configService, sessionLifecycleService, tokenManager, mfaLoggingService, userAuthAccountService) {
        this.redisService = redisService;
        this.rateLimitService = rateLimitService;
        this.configService = configService;
        this.sessionLifecycleService = sessionLifecycleService;
        this.tokenManager = tokenManager;
        this.mfaLoggingService = mfaLoggingService;
        this.userAuthAccountService = userAuthAccountService;
    }
    async execute(code, request, response) {
        this.logger.log('Verifying MFA challenge started');
        const { payload: userPayload, hashedTempSessionId } = await (0, mfa_utils_1.resolveTempSessionPayload)({
            request,
            redisService: this.redisService,
        });
        const mfaToken = request?.cookies?.[mfa_utils_1.MFA_TOKEN_COOKIE];
        if (!mfaToken) {
            this.logger.warn('MFA token not found');
            await this.mfaLoggingService.mfaChallengeFailed(userPayload.id, 'TOKEN_NOT_FOUND');
            throw new common_1.BadRequestException('INVALID_MFA_TOKEN');
        }
        await this.applyVerifyRateLimit(userPayload.id);
        const digest = (0, crypto_hash_1.cryptoHash)(mfaToken);
        const challengeKey = (0, mfa_utils_1.buildChallengeKey)(digest);
        const challenge = await this.redisService.get(challengeKey);
        if (!challenge) {
            this.logger.warn('MFA challenge not found or expired');
            await this.mfaLoggingService.mfaChallengeFailed(userPayload.id, 'CHALLENGE_NOT_FOUND');
            throw new common_1.BadRequestException('INVALID_MFA_TOKEN');
        }
        if (challenge.userId !== userPayload.id) {
            this.logger.warn('MFA challenge user mismatch');
            await this.mfaLoggingService.mfaChallengeFailed(userPayload.id, 'USER_MISMATCH');
            throw new common_1.BadRequestException('INVALID_MFA_TOKEN');
        }
        const codeDigest = (0, crypto_hash_1.cryptoHash)(code);
        if (codeDigest !== challenge.codeDigest) {
            this.logger.warn(`Invalid MFA code for user ${userPayload.id}`);
            await this.mfaLoggingService.mfaChallengeFailed(userPayload.id, 'INVALID_CODE');
            throw new common_1.BadRequestException('INVALID_MFA_CODE');
        }
        await this.redisService.delete(challengeKey);
        await this.redisService.delete((0, mfa_utils_1.buildUserPointerKey)(userPayload.id));
        const session = await this.sessionLifecycleService.createSession(userPayload.id, userPayload.sessionContext);
        const newRefreshVersion = session.refreshVersion + 1;
        const tokens = this.tokenManager.generateTokens(userPayload, {
            id: session.id,
            refreshVersion: newRefreshVersion,
        });
        await this.sessionLifecycleService.persistRefreshToken(session.id, tokens.refresh_token, session.refreshVersion, userPayload.sessionContext);
        this.tokenManager.setTokenCookies(tokens, response);
        (0, mfa_utils_1.clearCookie)(mfa_utils_1.MFA_TOKEN_COOKIE, response, this.configService);
        (0, mfa_utils_1.clearCookie)(mfa_utils_1.MFA_TEMP_SESSION_COOKIE, response, this.configService);
        await this.redisService.delete(hashedTempSessionId);
        await this.userAuthAccountService.updateLastLoginAt(userPayload.id);
        await this.mfaLoggingService.mfaChallengeVerified(userPayload.id);
        await this.rateLimitService.resetRateLimit(userPayload.loginRateLimitKey);
        this.logger.log(`MFA challenge verified for user ${userPayload.id}`);
        return {
            verified: true,
        };
    }
    async applyVerifyRateLimit(userId) {
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.MFA_RATE_LIMITS.MFA_VERIFY;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            limitExceededMessage: 'Too many verification attempts. Please try again later.',
            logContext: `userId=${userId}`,
        });
    }
};
exports.VerifyMfaChallengeService = VerifyMfaChallengeService;
exports.VerifyMfaChallengeService = VerifyMfaChallengeService = VerifyMfaChallengeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        rate_limit_service_1.RateLimitService,
        config_1.ConfigService,
        session_lifecycle_service_1.SessionLifecycleService,
        token_manager_service_1.TokenManagerService,
        mfa_logging_service_1.MfaLoggingService,
        user_auth_account_service_1.UserAuthAccountService])
], VerifyMfaChallengeService);
//# sourceMappingURL=verify-mfa-challenge.service.js.map