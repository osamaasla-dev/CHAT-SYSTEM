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
exports.RevokeSessionService = void 0;
const common_1 = require("@nestjs/common");
const request_context_service_1 = require("src/common/services/request-context.service");
const session_logging_service_1 = require("./session-logging.service");
const session_security_service_1 = require("src/sessions/services/session-security.service");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
let RevokeSessionService = class RevokeSessionService {
    requestContextService;
    sessionLoggingService;
    sessionSecurityService;
    sessionRevocationService;
    constructor(requestContextService, sessionLoggingService, sessionSecurityService, sessionRevocationService) {
        this.requestContextService = requestContextService;
        this.sessionLoggingService = sessionLoggingService;
        this.sessionSecurityService = sessionSecurityService;
        this.sessionRevocationService = sessionRevocationService;
    }
    async execute(request, sessionId) {
        const refreshToken = request.cookies?.refresh_token;
        if (!refreshToken) {
            throw new common_1.UnauthorizedException();
        }
        const sessionContext = this.requestContextService.snapshot();
        const { payload } = await this.sessionSecurityService.validateRefreshToken(refreshToken, sessionContext);
        const session = await this.sessionRevocationService.findSessionById(sessionId);
        if (!session || session.userId !== payload.sub) {
            this.sessionLoggingService.sessionRevokeUnauthorized(payload.sub, sessionId);
            throw new common_1.UnauthorizedException();
        }
        if (session.revokedAt) {
            return { message: 'Session already revoked' };
        }
        await this.sessionRevocationService.revokeSession(sessionId);
        this.sessionLoggingService.sessionRevoked(payload.sub, sessionId);
        return { message: 'Session revoked successfully' };
    }
};
exports.RevokeSessionService = RevokeSessionService;
exports.RevokeSessionService = RevokeSessionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [request_context_service_1.RequestContextService,
        session_logging_service_1.SessionLoggingService,
        session_security_service_1.SessionSecurityService,
        session_revocation_service_1.SessionRevocationService])
], RevokeSessionService);
//# sourceMappingURL=revoke-session.service.js.map