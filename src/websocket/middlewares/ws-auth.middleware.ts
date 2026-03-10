import * as cookie from 'cookie';
import type { Socket } from 'socket.io';
import type { AccessTokenService } from 'src/auth/modules/token/services/access-token.service';
import type { SessionRevocationService } from 'src/sessions/services/session-revocation.service';

export function createWsAuthMiddleware(
  accessTokenService: AccessTokenService,
  sessionRevocationService: SessionRevocationService,
) {
  return async (socket: Socket, next: (err?: Error) => void) => {
    const cookies = cookie.parse(socket.handshake.headers.cookie || '');
    const token = cookies['access_token']?.trim();

    if (!token) {
      return next(new Error('UNAUTHORIZED'));
    }

    try {
      const payload = accessTokenService.verify(token);
      const userId = payload.sub?.trim();
      const sessionId = payload.sessionId?.trim();

      if (!userId || !sessionId) {
        return next(new Error('UNAUTHORIZED'));
      }

      socket.user = {
        id: userId,
        email: payload.email,
        role: payload.role,
        sessionId,
      };

      const session = await sessionRevocationService.findSessionById(
        socket.user.sessionId,
      );

      if (!session || session.revokedAt) {
        return next(new Error('UNAUTHORIZED'));
      }

      return next();
    } catch {
      return next(new Error('UNAUTHORIZED'));
    }
  };
}
