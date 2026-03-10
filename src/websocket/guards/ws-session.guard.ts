import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Socket } from 'socket.io';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';

@Injectable()
export class WsSessionGuard implements CanActivate {
  constructor(
    private readonly sessionRevocationService: SessionRevocationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>();

    const sessionId = client.user?.sessionId?.trim();

    if (!sessionId) {
      this.unauthorized(client, 'NO_SESSION');
      return false;
    }

    const session =
      await this.sessionRevocationService.findSessionById(sessionId);

    if (!session || session.revokedAt) {
      this.unauthorized(client, 'SESSION_REVOKED');
      return false;
    }

    return true;
  }
  private unauthorized(client: Socket, reason: string) {
    client.emit('unauthorized', { reason });
    client.disconnect(true);
  }
}
