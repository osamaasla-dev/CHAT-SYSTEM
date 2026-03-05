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
var CreateMfaChallengeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateMfaChallengeService = void 0;
const common_1 = require("@nestjs/common");
const mail_service_1 = require("src/mail/mail.service");
const redis_service_1 = require("src/redis/redis.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const mfa_utils_1 = require("../utils/mfa-utils");
const config_1 = require("@nestjs/config");
const mfa_constants_1 = require("../constants/mfa.constants");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
const mfa_logging_service_1 = require("./mfa-logging.service");
let CreateMfaChallengeService = CreateMfaChallengeService_1 = class CreateMfaChallengeService {
    mailService;
    redisService;
    rateLimitService;
    configService;
    mfaLoggingService;
    logger = new common_1.Logger(CreateMfaChallengeService_1.name);
    constructor(mailService, redisService, rateLimitService, configService, mfaLoggingService) {
        this.mailService = mailService;
        this.redisService = redisService;
        this.rateLimitService = rateLimitService;
        this.configService = configService;
        this.mfaLoggingService = mfaLoggingService;
    }
    async execute(request, response) {
        this.logger.log('Creating MFA challenge started');
        const { payload: userPayload } = await (0, mfa_utils_1.resolveTempSessionPayload)({
            request,
            redisService: this.redisService,
        });
        await this.applyResendRateLimit(userPayload.id);
        await (0, mfa_utils_1.deleteExistingChallengeForUser)(this.redisService, userPayload.id);
        const { rawToken, digest, expiresAt } = (0, crypto_hash_1.generateToken)();
        const code = (0, mfa_utils_1.generateNumericCode)();
        const codeDigest = (0, crypto_hash_1.cryptoHash)(code);
        const challengeKey = (0, mfa_utils_1.buildChallengeKey)(digest);
        const pointerKey = (0, mfa_utils_1.buildUserPointerKey)(userPayload.id);
        const payload = {
            userId: userPayload.id,
            codeDigest,
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString(),
        };
        await this.redisService.set(challengeKey, payload, mfa_constants_1.MFA_CHALLENGE_TTL_SECONDS);
        await this.redisService.set(pointerKey, digest, mfa_constants_1.MFA_CHALLENGE_TTL_SECONDS);
        (0, mfa_utils_1.setCookie)(mfa_utils_1.MFA_TOKEN_COOKIE, rawToken, response, this.configService, mfa_constants_1.MFA_CHALLENGE_TTL_SECONDS);
        await this.mailService.sendMfaCodeEmail({
            to: userPayload.email,
            userName: userPayload.email,
            code: code,
        });
        await this.mfaLoggingService.mfaChallengeCreated(userPayload.id, userPayload.email);
        await this.mfaLoggingService.mfaCodeSent(userPayload.id, userPayload.email);
        this.logger.log(`MFA challenge created for user ${userPayload.id}`);
        return { expiresIn: mfa_constants_1.MFA_CHALLENGE_TTL_SECONDS };
    }
    async applyResendRateLimit(userId) {
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.MFA_RATE_LIMITS.MFA_RESEND;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `userId=${userId}`,
        });
    }
};
exports.CreateMfaChallengeService = CreateMfaChallengeService;
exports.CreateMfaChallengeService = CreateMfaChallengeService = CreateMfaChallengeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mail_service_1.MailService,
        redis_service_1.RedisService,
        rate_limit_service_1.RateLimitService,
        config_1.ConfigService,
        mfa_logging_service_1.MfaLoggingService])
], CreateMfaChallengeService);
//# sourceMappingURL=create-mfa-challenge.service.js.map