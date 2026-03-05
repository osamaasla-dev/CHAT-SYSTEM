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
var GoogleCallbackService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCallbackService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const request_context_service_1 = require("src/common/services/request-context.service");
const google_logging_service_1 = require("./google-logging.service");
const prisma_service_1 = require("src/prisma/prisma.service");
const google_oauth_service_1 = require("./google-oauth.service");
const google_user_resolver_service_1 = require("./google-user-resolver.service");
const frontend_redirect_service_1 = require("src/common/services/frontend-redirect.service");
const token_manager_service_1 = require("src/auth/modules/token/services/token-manager.service");
const session_lifecycle_service_1 = require("src/sessions/services/session-lifecycle.service");
let GoogleCallbackService = GoogleCallbackService_1 = class GoogleCallbackService {
    configService;
    prisma;
    sessionLifecycleService;
    tokenManager;
    requestContextService;
    googleLoggingService;
    googleOAuthService;
    googleUserResolver;
    frontendRedirect;
    logger = new common_1.Logger(GoogleCallbackService_1.name);
    constructor(configService, prisma, sessionLifecycleService, tokenManager, requestContextService, googleLoggingService, googleOAuthService, googleUserResolver, frontendRedirect) {
        this.configService = configService;
        this.prisma = prisma;
        this.sessionLifecycleService = sessionLifecycleService;
        this.tokenManager = tokenManager;
        this.requestContextService = requestContextService;
        this.googleLoggingService = googleLoggingService;
        this.googleOAuthService = googleOAuthService;
        this.googleUserResolver = googleUserResolver;
        this.frontendRedirect = frontendRedirect;
    }
    async execute(code, state, response) {
        const frontendRedirectUrl = this.configService.get('FRONTEND_GOOGLE_REDIRECT_URL');
        try {
            this.logger.log('Google callback started');
            if (!code) {
                this.frontendRedirect.redirect(response, frontendRedirectUrl);
                this.logger.warn('Google authorization code is required');
                throw new common_1.BadRequestException('Google authorization code is required');
            }
            if (!state) {
                this.frontendRedirect.redirect(response, frontendRedirectUrl);
                this.logger.warn('Google state parameter is required');
                throw new common_1.BadRequestException('Google state parameter is required');
            }
            const profile = await this.googleOAuthService.fetchVerifiedProfile(code, state);
            const sessionContext = this.requestContextService.snapshot();
            const { user, tokens } = await this.prisma.$transaction(async (tx) => {
                const resolvedUser = await this.googleUserResolver.resolveUser(profile, tx);
                const session = await this.sessionLifecycleService.createSession(resolvedUser.id, sessionContext, tx);
                const newRefreshVersion = session.refreshVersion + 1;
                const tokens = this.tokenManager.generateTokens({
                    id: resolvedUser.id,
                    email: resolvedUser.email,
                    role: resolvedUser.role,
                }, {
                    id: session.id,
                    refreshVersion: newRefreshVersion,
                });
                await this.sessionLifecycleService.persistRefreshToken(session.id, tokens.refresh_token, session.refreshVersion, sessionContext, tx);
                return { user: resolvedUser, session, tokens };
            });
            this.tokenManager.setTokenCookies(tokens, response);
            await this.googleLoggingService.googleLoginSuccess(user.id, user.email);
            this.frontendRedirect.redirect(response, frontendRedirectUrl);
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            this.logger.error('Google callback failed', err);
            this.frontendRedirect.redirect(response, frontendRedirectUrl);
            return;
        }
    }
};
exports.GoogleCallbackService = GoogleCallbackService;
exports.GoogleCallbackService = GoogleCallbackService = GoogleCallbackService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService,
        session_lifecycle_service_1.SessionLifecycleService,
        token_manager_service_1.TokenManagerService,
        request_context_service_1.RequestContextService,
        google_logging_service_1.GoogleLoggingService,
        google_oauth_service_1.GoogleOAuthService,
        google_user_resolver_service_1.GoogleUserResolverService,
        frontend_redirect_service_1.FrontendRedirectService])
], GoogleCallbackService);
//# sourceMappingURL=google-callback.service.js.map