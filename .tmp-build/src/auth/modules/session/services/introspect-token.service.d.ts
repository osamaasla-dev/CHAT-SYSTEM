import { UsersService } from 'src/users/users.service';
import { RequestContextService } from 'src/common/services/request-context.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import type { RequestWithCookies } from 'src/common/types/request.types';
import type { TokenIntrospectionResponse } from '../types/session.types';
import { AccessTokenService } from '../../token/services/access-token.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
export declare class IntrospectTokenService {
    private readonly accessTokenService;
    private readonly sessionRevocationService;
    private readonly usersService;
    private readonly requestContextService;
    private readonly rateLimitService;
    private readonly logger;
    constructor(accessTokenService: AccessTokenService, sessionRevocationService: SessionRevocationService, usersService: UsersService, requestContextService: RequestContextService, rateLimitService: RateLimitService);
    private applyRateLimit;
    execute(request: RequestWithCookies): Promise<TokenIntrospectionResponse>;
}
