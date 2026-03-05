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
var SessionSecurityService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionSecurityService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const refresh_token_service_1 = require("src/auth/modules/token/services/refresh-token.service");
const session_repository_1 = require("../repositories/session.repository");
const ip_util_1 = require("../utils/ip.util");
const session_revocation_service_1 = require("./session-revocation.service");
const session_logging_service_1 = require("./session-logging.service");
let SessionSecurityService = SessionSecurityService_1 = class SessionSecurityService {
    sessionRepository;
    refreshTokenService;
    sessionRevocationService;
    sessionLoggingService;
    logger = new common_1.Logger(SessionSecurityService_1.name);
    constructor(sessionRepository, refreshTokenService, sessionRevocationService, sessionLoggingService) {
        this.sessionRepository = sessionRepository;
        this.refreshTokenService = refreshTokenService;
        this.sessionRevocationService = sessionRevocationService;
        this.sessionLoggingService = sessionLoggingService;
    }
    async validateRefreshToken(refreshToken, context) {
        this.logger.log('Validating refresh token start');
        const payload = this.refreshTokenService.verify(refreshToken);
        this.logger.log('Validating refresh token end', { payload });
        const session = await this.sessionRepository.findUnique({
            id: payload.sessionId,
        });
        if (!session) {
            await this.sessionLoggingService.sessionNotFound(payload.sessionId);
            throw new common_1.UnauthorizedException('Invalid session');
        }
        if (session.userId !== payload.sub) {
            await this.sessionLoggingService.sessionUserMismatch(session.userId, session.id, payload.sub);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Invalid session');
        }
        if (session.revokedAt !== null) {
            await this.sessionLoggingService.sessionAlreadyRevoked(session.userId, session.id);
            throw new common_1.UnauthorizedException('Invalid session');
        }
        const requestIp = context?.ip;
        const requestUserAgent = context?.userAgent;
        if (session.ip && requestIp && !(0, ip_util_1.areIpsInSameSubnet)(session.ip, requestIp)) {
            await this.sessionLoggingService.sessionIpMismatch(session.userId, session.id, session.ip, requestIp);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Session IP mismatch');
        }
        if (session.userAgent &&
            requestUserAgent &&
            session.userAgent !== requestUserAgent) {
            await this.sessionLoggingService.sessionUserAgentMismatch(session.userId, session.id, session.userAgent, requestUserAgent);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Session user agent mismatch');
        }
        if (session.expiresAt < new Date()) {
            await this.sessionLoggingService.sessionExpired(session.userId, session.id);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Session expired');
        }
        if (session.refreshVersion !== payload.refreshVersion) {
            await this.sessionLoggingService.sessionVersionMismatch(session.userId, session.id, session.refreshVersion, payload.refreshVersion);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Invalid session');
        }
        const isTokenValid = await bcrypt.compare(refreshToken, session.hashedRefreshToken || '');
        if (!isTokenValid) {
            await this.sessionLoggingService.sessionRefreshTokenInvalid(session.userId, session.id);
            await this.sessionRevocationService.revokeSession(session.id);
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        return { session, payload };
    }
};
exports.SessionSecurityService = SessionSecurityService;
exports.SessionSecurityService = SessionSecurityService = SessionSecurityService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_repository_1.SessionRepository,
        refresh_token_service_1.RefreshTokenService,
        session_revocation_service_1.SessionRevocationService,
        session_logging_service_1.SessionLoggingService])
], SessionSecurityService);
//# sourceMappingURL=session-security.service.js.map