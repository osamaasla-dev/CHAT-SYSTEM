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
exports.EmailLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let EmailLoggingService = class EmailLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    emailVerified(userId, email) {
        return this.loggingService.logEvent({
            type: 'EMAIL_VERIFIED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    emailVerificationFailed(email, reason) {
        return this.loggingService.logEvent({
            type: 'EMAIL_VERIFICATION_FAILED',
            level: client_1.LogLevel.WARN,
            context: { email, reason },
        });
    }
    emailChangeRequested(userId, newEmail) {
        return this.loggingService.logEvent({
            type: 'EMAIL_CHANGE_REQUESTED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { newEmail },
        });
    }
    emailChangeCompleted(userId, oldEmail, newEmail) {
        return this.loggingService.logEvent({
            type: 'EMAIL_CHANGE_COMPLETED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { oldEmail, newEmail },
        });
    }
    emailChangeFailed(userId, newEmail, reason) {
        return this.loggingService.logEvent({
            type: 'EMAIL_CHANGE_FAILED',
            level: client_1.LogLevel.WARN,
            userId,
            context: { newEmail, reason },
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
exports.EmailLoggingService = EmailLoggingService;
exports.EmailLoggingService = EmailLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], EmailLoggingService);
//# sourceMappingURL=email-logging.service.js.map