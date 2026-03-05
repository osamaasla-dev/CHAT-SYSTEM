import { RequestContextService } from 'src/common/services/request-context.service';
import { SessionSecurityService } from 'src/sessions/services/session-security.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { SessionLoggingService } from './session-logging.service';
export declare class LogoutService {
    private readonly requestContextService;
    private readonly sessionSecurityService;
    private readonly sessionRevocationService;
    private readonly sessionLoggingService;
    private readonly logger;
    constructor(requestContextService: RequestContextService, sessionSecurityService: SessionSecurityService, sessionRevocationService: SessionRevocationService, sessionLoggingService: SessionLoggingService);
    execute(request: RequestWithCookies): Promise<{
        message: string;
    }>;
}
