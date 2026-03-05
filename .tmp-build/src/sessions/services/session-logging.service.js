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
exports.SessionLoggingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const logging_service_1 = require("src/logging/logging.service");
let SessionLoggingService = class SessionLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    sessionNotFound(sessionId) {
        return this.loggingService.logEvent({
            type: 'SESSION_NOT_FOUND',
            level: client_1.LogLevel.WARN,
            context: { sessionId },
        });
    }
    sessionUserMismatch(userId, sessionId, tokenSub) {
        return this.loggingService.logEvent({
            type: 'SESSION_USER_MISMATCH',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId, tokenSub },
        });
    }
    sessionAlreadyRevoked(userId, sessionId) {
        return this.loggingService.logEvent({
            type: 'SESSION_ALREADY_REVOKED',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId },
        });
    }
    sessionIpMismatch(userId, sessionId, expectedIp, requestIp) {
        return this.loggingService.logEvent({
            type: 'SESSION_IP_MISMATCH',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId, expectedIp, requestIp },
        });
    }
    sessionUserAgentMismatch(userId, sessionId, expectedUserAgent, requestUserAgent) {
        return this.loggingService.logEvent({
            type: 'SESSION_USER_AGENT_MISMATCH',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId, expectedUserAgent, requestUserAgent },
        });
    }
    sessionExpired(userId, sessionId) {
        return this.loggingService.logEvent({
            type: 'SESSION_EXPIRED',
            level: client_1.LogLevel.INFO,
            userId,
            context: { sessionId },
        });
    }
    sessionVersionMismatch(userId, sessionId, expectedVersion, tokenVersion) {
        return this.loggingService.logEvent({
            type: 'SESSION_VERSION_MISMATCH',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId, expectedVersion, tokenVersion },
        });
    }
    sessionRefreshTokenInvalid(userId, sessionId) {
        return this.loggingService.logEvent({
            type: 'SESSION_REFRESH_TOKEN_INVALID',
            level: client_1.LogLevel.WARN,
            userId,
            context: { sessionId },
        });
    }
};
exports.SessionLoggingService = SessionLoggingService;
exports.SessionLoggingService = SessionLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], SessionLoggingService);
//# sourceMappingURL=session-logging.service.js.map