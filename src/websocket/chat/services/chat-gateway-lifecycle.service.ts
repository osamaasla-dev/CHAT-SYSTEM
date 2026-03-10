import { Injectable, Logger } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';
import { AccessTokenService } from 'src/auth/modules/token/services/access-token.service';
import { MessageRealtimeEventsService } from 'src/messages/services/shared/message-realtime-events.service';
import { SyncDeliveredMessagesService } from 'src/messages/services/sync-delivered-messages/sync-delivered-messages.service';
import { NotificationRealtimeEventsService } from 'src/notifications/services/notification-realtime-events.service';
import { SessionPresenceService } from 'src/presence/services/session-presence.service';
import { UserPresenceService } from 'src/presence/services/user-presence.service';
import { UserStateService } from 'src/presence/services/user-state.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import { createWsAuthMiddleware } from '../../middlewares/ws-auth.middleware';
import { MessageRealtimeStateService } from 'src/messages/services/shared/message-realtime-state.service';

@Injectable()
export class ChatGatewayLifecycleService {
  private readonly logger = new Logger(ChatGatewayLifecycleService.name);

  constructor(
    private readonly accessTokenService: AccessTokenService,
    private readonly sessionRevocationService: SessionRevocationService,
    private readonly sessionPresenceService: SessionPresenceService,
    private readonly userPresenceService: UserPresenceService,
    private readonly userStateService: UserStateService,
    private readonly privacyService: PrivacyService,
    private readonly syncDeliveredMessagesService: SyncDeliveredMessagesService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
    private readonly notificationRealtimeEventsService: NotificationRealtimeEventsService,
    private readonly messageRealtimeStateService: MessageRealtimeStateService,
  ) {}

  afterInit(server: Server): void {
    this.messageRealtimeEventsService.bindServer(server);
    this.notificationRealtimeEventsService.bindServer(server);
    const authMiddleware = createWsAuthMiddleware(
      this.accessTokenService,
      this.sessionRevocationService,
    );

    server.use((socket, next) => {
      void authMiddleware(socket, next);
    });
  }

  async handleConnection(server: Server, socket: Socket): Promise<void> {
    const currentUser = socket.user;
    const userId = currentUser?.id?.trim() ?? '';
    const sessionId = currentUser?.sessionId?.trim() ?? '';

    if (!userId || !sessionId) {
      this.logger.warn(
        `Rejecting socket ${socket.id} because auth context is missing`,
      );
      socket.emit('unauthorized', { reason: 'UNAUTHORIZED' });
      socket.disconnect(true);
      return;
    }
    const wasOnline = await this.userPresenceService.isUserOnline(userId);

    await this.sessionPresenceService.handleNewSocket(
      sessionId,
      socket,
      server,
    );
    await socket.join(`user:${userId}`);
    await this.userPresenceService.addSessionToUser(userId, sessionId);

    await this.syncDeliveredAndBroadcast(userId);

    if (!wasOnline) {
      await this.userStateService.setUserState({
        userId,
        status: 'online',
      });

      const presenceHidden = await this.privacyService.isPresenceHidden(userId);
      if (!presenceHidden) {
        server.to(`chat:presence:user:${userId}`).emit('chat:presence:update', {
          userId,
          status: 'online',
        });
      }
    }
  }

  async handleDisconnect(server: Server, socket: Socket): Promise<void> {
    const currentUser = socket.user;
    const userId = currentUser?.id?.trim() ?? '';
    const sessionId = currentUser?.sessionId?.trim() ?? '';

    if (!userId || !sessionId) {
      return;
    }
    await this.messageRealtimeStateService.clearSocketViews(userId, socket.id);

    const didClearSessionPresence =
      await this.sessionPresenceService.clearSessionPresenceIfOwnedBySocket(
        sessionId,
        socket.id,
      );

    // Ignore stale disconnects from an old socket that was already replaced
    // by a newer socket for the same session.
    if (!didClearSessionPresence) {
      return;
    }

    await this.userPresenceService.removeSessionFromUser(userId, sessionId);
    const isOnline = await this.userPresenceService.isUserOnline(userId);

    if (!isOnline) {
      const timestamp = new Date().toISOString();
      await this.userStateService.setUserState({
        userId,
        status: 'offline',
        lastSeen: timestamp,
      });

      const presenceHidden = await this.privacyService.isPresenceHidden(userId);
      if (!presenceHidden) {
        server.to(`chat:presence:user:${userId}`).emit('chat:presence:update', {
          userId,
          status: 'offline',
          timestamp,
        });
      }
    }
  }

  private async syncDeliveredAndBroadcast(userId: string): Promise<void> {
    try {
      const result = await this.syncDeliveredMessagesService.execute(userId);
      this.messageRealtimeEventsService.emitReceiptUpdates(
        result.realtimeUpdates,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Failed to sync delivered messages for connected user ${userId}: ${errorMessage}`,
      );
    }
  }
}
