import { EmailLoggingService } from './email-logging.service';
import { SessionSecurityService } from 'src/sessions/services/session-security.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import { RequestContextService } from 'src/common/services/request-context.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { ConfigService } from '@nestjs/config';
import type { FastifyReply } from 'fastify';
import { FrontendRedirectService } from 'src/common/services/frontend-redirect.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import { NotificationsSettingsService } from 'src/settings/features/notifications/notifications-settings.service';
export declare class VerifyEmailService {
    private readonly userAuthEmailService;
    private readonly emailLoggingService;
    private readonly sessionSecurityService;
    private readonly sessionRevocationService;
    private readonly requestContextService;
    private readonly configService;
    private readonly frontendRedirectService;
    private readonly privacyService;
    private readonly notificationsSettingsService;
    private readonly logger;
    constructor(userAuthEmailService: UserAuthEmailService, emailLoggingService: EmailLoggingService, sessionSecurityService: SessionSecurityService, sessionRevocationService: SessionRevocationService, requestContextService: RequestContextService, configService: ConfigService, frontendRedirectService: FrontendRedirectService, privacyService: PrivacyService, notificationsSettingsService: NotificationsSettingsService);
    execute(token: string, response: FastifyReply, request?: RequestWithCookies): Promise<void>;
}
