import { ConfigService } from '@nestjs/config';
import type { FastifyReply } from 'fastify';
import { RequestContextService } from 'src/common/services/request-context.service';
import { GoogleLoggingService } from './google-logging.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { GoogleOAuthService } from './google-oauth.service';
import { GoogleUserResolverService } from './google-user-resolver.service';
import { FrontendRedirectService } from 'src/common/services/frontend-redirect.service';
import { TokenManagerService } from 'src/auth/modules/token/services/token-manager.service';
import { SessionLifecycleService } from 'src/sessions/services/session-lifecycle.service';
export declare class GoogleCallbackService {
    private readonly configService;
    private readonly prisma;
    private readonly sessionLifecycleService;
    private readonly tokenManager;
    private readonly requestContextService;
    private readonly googleLoggingService;
    private readonly googleOAuthService;
    private readonly googleUserResolver;
    private readonly frontendRedirect;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService, sessionLifecycleService: SessionLifecycleService, tokenManager: TokenManagerService, requestContextService: RequestContextService, googleLoggingService: GoogleLoggingService, googleOAuthService: GoogleOAuthService, googleUserResolver: GoogleUserResolverService, frontendRedirect: FrontendRedirectService);
    execute(code: string, state: string, response: FastifyReply): Promise<void>;
}
