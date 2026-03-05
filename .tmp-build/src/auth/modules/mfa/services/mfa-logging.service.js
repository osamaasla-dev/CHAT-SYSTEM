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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MfaLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let MfaLoggingService = class MfaLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    mfaChallengeCreated(userId, email) {
        return this.loggingService.logEvent({
            type: 'MFA_CHALLENGE_CREATED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    mfaChallengeVerified(userId) {
        return this.loggingService.logEvent({
            type: 'MFA_CHALLENGE_VERIFIED',
            level: client_1.LogLevel.INFO,
            userId,
            context: {},
        });
    }
    mfaChallengeFailed(userId, reason) {
        return this.loggingService.logEvent({
            type: 'MFA_CHALLENGE_FAILED',
            level: client_1.LogLevel.WARN,
            userId,
            context: { reason },
        });
    }
    mfaCodeSent(userId, email) {
        return this.loggingService.logEvent({
            type: 'MFA_CODE_SENT',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    mfaVerificationRateLimited(userId) {
        return this.loggingService.logEvent({
            type: 'MFA_VERIFICATION_RATE_LIMITED',
            level: client_1.LogLevel.WARN,
            userId,
            context: {},
        });
    }
    mfaResendRateLimited(userId) {
        return this.loggingService.logEvent({
            type: 'MFA_RESEND_RATE_LIMITED',
            level: client_1.LogLevel.WARN,
            userId,
            context: {},
        });
    }
};
exports.MfaLoggingService = MfaLoggingService;
exports.MfaLoggingService = MfaLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], MfaLoggingService);
//# sourceMappingURL=mfa-logging.service.js.map