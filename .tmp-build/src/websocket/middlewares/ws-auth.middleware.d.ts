import type { Socket } from 'socket.io';
import type { AccessTokenService } from 'src/auth/modules/token/services/access-token.service';
import type { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
export declare function createWsAuthMiddleware(accessTokenService: AccessTokenService, sessionRevocationService: SessionRevocationService): (socket: Socket, next: (err?: Error) => void) => Promise<void>;
