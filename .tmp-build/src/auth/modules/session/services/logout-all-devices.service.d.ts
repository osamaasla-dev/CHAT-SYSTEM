import { RequestContextService } from 'src/common/services/request-context.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { SessionLoggingService } from './session-logging.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import { SessionSecurityService } from 'src/sessions/services/session-security.service';
export declare class LogoutAllDevicesService {
    private readonly requestContextService;
    private readonly sessionRevocationService;
    private readonly sessionSecurityService;
    private readonly sessionLoggingService;
    private readonly logger;
    constructor(requestContextService: RequestContextService, sessionRevocationService: SessionRevocationService, sessionSecurityService: SessionSecurityService, sessionLoggingService: SessionLoggingService);
    execute(request: RequestWithCookies): Promise<void>;
}
