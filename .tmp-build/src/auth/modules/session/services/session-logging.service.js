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
const logging_service_1 = require("src/logging/logging.service");
let SessionLoggingService = class SessionLoggingService {
    loggingService;
    constructor(loggingService) {
        this.loggingService = loggingService;
    }
    sessionRevokeUnauthorized(userId, sessionId) {
        void this.loggingService.logEvent({
            type: 'SESSION_REVOKE_UNAUTHORIZED',
            level: 'WARN',
            userId,
            context: {
                sessionId,
                timestamp: new Date().toISOString(),
            },
        });
    }
    sessionRevoked(userId, sessionId) {
        void this.loggingService.logEvent({
            type: 'SESSION_REVOKED',
            level: 'INFO',
            userId,
            context: {
                sessionId,
                timestamp: new Date().toISOString(),
            },
        });
    }
    logoutSuccess(userId, sessionId) {
        void this.loggingService.logEvent({
            type: 'LOGOUT_SUCCESS',
            level: 'INFO',
            userId,
            context: {
                sessionId,
                timestamp: new Date().toISOString(),
            },
        });
    }
    logoutFailed(reason) {
        void this.loggingService.logEvent({
            type: 'LOGOUT_FAILED',
            level: 'ERROR',
            context: {
                reason,
                timestamp: new Date().toISOString(),
            },
        });
    }
    logoutAllDevices(userId) {
        void this.loggingService.logEvent({
            type: 'LOGOUT_ALL_DEVICES',
            level: 'INFO',
            userId,
            context: {
                timestamp: new Date().toISOString(),
            },
        });
    }
    logoutAllDevicesFailed(reason) {
        void this.loggingService.logEvent({
            type: 'LOGOUT_ALL_DEVICES_FAILED',
            level: 'ERROR',
            context: {
                reason,
                timestamp: new Date().toISOString(),
            },
        });
    }
    refreshTokenRotated(userId, sessionId) {
        void this.loggingService.logEvent({
            type: 'REFRESH_TOKEN_ROTATED',
            level: 'INFO',
            userId,
            context: {
                sessionId,
                timestamp: new Date().toISOString(),
            },
        });
    }
};
exports.SessionLoggingService = SessionLoggingService;
exports.SessionLoggingService = SessionLoggingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logging_service_1.LoggingService])
], SessionLoggingService);
//# sourceMappingURL=session-logging.service.js.map