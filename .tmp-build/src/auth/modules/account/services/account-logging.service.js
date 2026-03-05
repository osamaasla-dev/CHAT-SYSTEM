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
exports.AccountLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let AccountLoggingService = class AccountLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    signupStarted(email, name) {
        return this.loggingService.logEvent({
            type: 'SIGNUP_STARTED',
            level: client_1.LogLevel.INFO,
            context: { email, name },
        });
    }
    signupCompleted(userId, email, name) {
        return this.loggingService.logEvent({
            type: 'SIGNUP_COMPLETED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email, name },
        });
    }
    signupFailed(email, reason) {
        return this.loggingService.logEvent({
            type: 'SIGNUP_FAILED',
            level: client_1.LogLevel.WARN,
            context: { email, reason },
        });
    }
    loginStarted(email) {
        return this.loggingService.logEvent({
            type: 'LOGIN_STARTED',
            level: client_1.LogLevel.INFO,
            context: { email },
        });
    }
    loginCompleted(userId, email, sessionId) {
        return this.loggingService.logEvent({
            type: 'LOGIN_COMPLETED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email, sessionId },
        });
    }
    loginFailed(email, reason) {
        return this.loggingService.logEvent({
            type: 'LOGIN_FAILED',
            level: client_1.LogLevel.WARN,
            context: { email, reason },
        });
    }
    mfaRequired(userId, email) {
        return this.loggingService.logEvent({
            type: 'MFA_REQUIRED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    verificationEmailSent(email, userId) {
        return this.loggingService.logEvent({
            type: 'VERIFICATION_EMAIL_SENT',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
};
exports.AccountLoggingService = AccountLoggingService;
exports.AccountLoggingService = AccountLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], AccountLoggingService);
//# sourceMappingURL=account-logging.service.js.map