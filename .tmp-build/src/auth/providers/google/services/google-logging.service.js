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
exports.GoogleLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let GoogleLoggingService = class GoogleLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    googleLoginInitiated(userId, email) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_LOGIN_INITIATED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    googleLoginSuccess(userId, email) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_LOGIN_SUCCESS',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    googleLoginFailed(error) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_LOGIN_FAILED',
            level: client_1.LogLevel.ERROR,
            context: { error },
        });
    }
    googleCallbackReceived(code, state) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_CALLBACK_RECEIVED',
            level: client_1.LogLevel.INFO,
            context: { code: code.substring(0, 10) + '...', state },
        });
    }
    googleUserCreated(userId, email) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_USER_CREATED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
    googleUserLinked(userId, email) {
        return this.loggingService.logEvent({
            type: 'GOOGLE_USER_LINKED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { email },
        });
    }
};
exports.GoogleLoggingService = GoogleLoggingService;
exports.GoogleLoggingService = GoogleLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], GoogleLoggingService);
//# sourceMappingURL=google-logging.service.js.map