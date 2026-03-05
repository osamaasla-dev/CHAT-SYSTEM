import type { RequestWithCookies } from 'src/common/types/request.types';
import { RequestContextService } from 'src/common/services/request-context.service';
import { SessionLoggingService } from './session-logging.service';
import { SessionSecurityService } from 'src/sessions/services/session-security.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
export declare class RevokeSessionService {
    private readonly requestContextService;
    private readonly sessionLoggingService;
    private readonly sessionSecurityService;
    private readonly sessionRevocationService;
    constructor(requestContextService: RequestContextService, sessionLoggingService: SessionLoggingService, sessionSecurityService: SessionSecurityService, sessionRevocationService: SessionRevocationService);
    execute(request: RequestWithCookies, sessionId: string): Promise<{
        message: string;
    }>;
}
