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
var RefreshTokensService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokensService = void 0;
const common_1 = require("@nestjs/common");
const request_context_service_1 = require("src/common/services/request-context.service");
const users_service_1 = require("src/users/users.service");
const session_logging_service_1 = require("./session-logging.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const token_manager_service_1 = require("src/auth/modules/token/services/token-manager.service");
const session_security_service_1 = require("src/sessions/services/session-security.service");
const session_lifecycle_service_1 = require("src/sessions/services/session-lifecycle.service");
let RefreshTokensService = RefreshTokensService_1 = class RefreshTokensService {
    requestContextService;
    sessionSecurityService;
    sessionLifecycleService;
    usersService;
    tokenManager;
    sessionLoggingService;
    rateLimitService;
    logger = new common_1.Logger(RefreshTokensService_1.name);
    constructor(requestContextService, sessionSecurityService, sessionLifecycleService, usersService, tokenManager, sessionLoggingService, rateLimitService) {
        this.requestContextService = requestContextService;
        this.sessionSecurityService = sessionSecurityService;
        this.sessionLifecycleService = sessionLifecycleService;
        this.usersService = usersService;
        this.tokenManager = tokenManager;
        this.sessionLoggingService = sessionLoggingService;
        this.rateLimitService = rateLimitService;
    }
    async execute(request, response) {
        try {
            this.logger.log('Refreshing tokens started');
            const refreshToken = request.cookies?.refresh_token;
            if (!refreshToken) {
                this.logger.warn('No refresh token provided');
                throw new common_1.UnauthorizedException();
            }
            const sessionContext = this.requestContextService.snapshot();
            const { session, payload } = await this.sessionSecurityService.validateRefreshToken(refreshToken, sessionContext);
            const { limit, windowSeconds, keyPrefix } = rate_limit_constants_1.SESSION_RATE_LIMITS.REFRESH;
            const identifier = `${session.id}:${sessionContext.ip ?? 'unknown'}:${sessionContext.userAgent ?? 'unknown'}`;
            const logContext = `session_id=${session.id} ip=${sessionContext.ip ?? 'unknown'} ua=${sessionContext.userAgent ?? 'unknown'}`;
            await this.rateLimitService.enforceRateLimit({
                keyPrefix,
                identifier,
                limit,
                windowSeconds,
                limitExceededMessage: 'Too many refresh attempts. Please try again later.',
                logContext,
            });
            const user = await this.usersService.findById(payload.sub);
            if (!user) {
                this.logger.warn('User not found');
                throw new common_1.UnauthorizedException();
            }
            const newRefreshVersion = session.refreshVersion + 1;
            const tokens = this.tokenManager.generateTokens(user, {
                id: session.id,
                refreshVersion: newRefreshVersion,
            });
            await this.sessionLifecycleService.persistRefreshToken(session.id, tokens.refresh_token, session.refreshVersion, sessionContext);
            this.tokenManager.setTokenCookies(tokens, response);
            this.sessionLoggingService.refreshTokenRotated(user.id, session.id);
            return {
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                user,
            };
        }
        catch (error) {
            this.logger.error('Refreshing tokens failed', error);
            throw new common_1.UnauthorizedException();
        }
    }
};
exports.RefreshTokensService = RefreshTokensService;
exports.RefreshTokensService = RefreshTokensService = RefreshTokensService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [request_context_service_1.RequestContextService,
        session_security_service_1.SessionSecurityService,
        session_lifecycle_service_1.SessionLifecycleService,
        users_service_1.UsersService,
        token_manager_service_1.TokenManagerService,
        session_logging_service_1.SessionLoggingService,
        rate_limit_service_1.RateLimitService])
], RefreshTokensService);
//# sourceMappingURL=refresh-tokens.service.js.map