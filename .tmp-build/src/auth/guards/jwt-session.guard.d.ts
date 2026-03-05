import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
export declare class JwtSessionGuard implements CanActivate {
    private readonly sessionRevocationService;
    constructor(sessionRevocationService: SessionRevocationService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
