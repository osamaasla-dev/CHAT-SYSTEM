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
var IntrospectTokenService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntrospectTokenService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const request_context_service_1 = require("src/common/services/request-context.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const common_2 = require("@nestjs/common");
const access_token_service_1 = require("../../token/services/access-token.service");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
let IntrospectTokenService = IntrospectTokenService_1 = class IntrospectTokenService {
    accessTokenService;
    sessionRevocationService;
    usersService;
    requestContextService;
    rateLimitService;
    logger = new common_1.Logger(IntrospectTokenService_1.name);
    constructor(accessTokenService, sessionRevocationService, usersService, requestContextService, rateLimitService) {
        this.accessTokenService = accessTokenService;
        this.sessionRevocationService = sessionRevocationService;
        this.usersService = usersService;
        this.requestContextService = requestContextService;
        this.rateLimitService = rateLimitService;
    }
    async applyRateLimit(sessionId, sessionContext) {
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.SESSION_RATE_LIMITS.INTROSPECTION;
        const ip = sessionContext.ip ?? 'unknown';
        const userAgent = sessionContext.userAgent ?? 'unknown';
        return this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: `${sessionId ?? 'unknown'}:${ip}:${userAgent}`,
            limit,
            windowSeconds,
            logContext: `sessionId=${sessionId} ip=${ip} ua=${userAgent}`,
        });
    }
    async execute(request) {
        try {
            this.logger.log('Introspecting token started');
            const sessionContext = this.requestContextService.snapshot();
            const accessToken = request?.cookies?.access_token;
            if (!accessToken) {
                this.logger.warn('No access token provided');
                throw new common_2.UnauthorizedException();
            }
            const payload = this.accessTokenService.verify(accessToken);
            await this.applyRateLimit(payload.sessionId ?? '', sessionContext);
            const user = await this.usersService.findById(payload.sub);
            if (!user) {
                this.logger.warn('User not found');
                throw new common_2.UnauthorizedException();
            }
            const session = await this.sessionRevocationService.findSessionById(payload.sessionId);
            if (!session || session.revokedAt) {
                this.logger.warn('Session not found or revoked');
                throw new common_2.UnauthorizedException();
            }
            if (payload.refreshVersion !== session.refreshVersion)
                throw new common_2.UnauthorizedException();
            const decodedToken = this.accessTokenService.decode(accessToken);
            const issuedAt = new Date(decodedToken.iat * 1000).toISOString();
            const expiresAt = new Date(decodedToken.exp * 1000).toISOString();
            this.logger.log('Token introspected successfully');
            return {
                token: {
                    active: true,
                    type: 'access',
                    issuedAt,
                    expiresAt,
                },
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                },
            };
        }
        catch (error) {
            this.logger.error('Token introspection failed', error);
            throw new common_2.UnauthorizedException();
        }
    }
};
exports.IntrospectTokenService = IntrospectTokenService;
exports.IntrospectTokenService = IntrospectTokenService = IntrospectTokenService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [access_token_service_1.AccessTokenService,
        session_revocation_service_1.SessionRevocationService,
        users_service_1.UsersService,
        request_context_service_1.RequestContextService,
        rate_limit_service_1.RateLimitService])
], IntrospectTokenService);
//# sourceMappingURL=introspect-token.service.js.map