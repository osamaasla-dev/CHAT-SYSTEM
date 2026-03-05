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
exports.PasswordLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let PasswordLoggingService = class PasswordLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    passwordChanged(userId) {
        return this.loggingService.logEvent({
            type: 'PASSWORD_CHANGED',
            level: client_1.LogLevel.INFO,
            userId,
            context: {},
        });
    }
    passwordResetRequested(userId, email) {
        return this.loggingService.logEvent({
            type: 'PASSWORD_RESET_REQUESTED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    passwordResetCompleted(userId) {
        return this.loggingService.logEvent({
            type: 'PASSWORD_RESET_COMPLETED',
            level: client_1.LogLevel.INFO,
            userId,
            context: {},
        });
    }
    passwordResetFailed(email, reason) {
        return this.loggingService.logEvent({
            type: 'PASSWORD_RESET_FAILED',
            level: client_1.LogLevel.WARN,
            context: { email, reason },
        });
    }
    passwordChangeFailed(userId, reason) {
        return this.loggingService.logEvent({
            type: 'PASSWORD_CHANGE_FAILED',
            level: client_1.LogLevel.WARN,
            userId,
            context: { reason },
        });
    }
};
exports.PasswordLoggingService = PasswordLoggingService;
exports.PasswordLoggingService = PasswordLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], PasswordLoggingService);
//# sourceMappingURL=password-logging.service.js.map