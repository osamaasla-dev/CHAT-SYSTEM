import { HttpException, Logger, UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AccessTokenService } from 'src/auth/modules/token/services/access-token.service';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { MarkMessagesSeenService } from 'src/messages/services/mark-messages-seen.service';
import { MessageRealtimeStateService } from 'src/messages/services/message-realtime-state.service';
import { SyncDeliveredMessagesService } from 'src/messages/services/sync-delivered-messages.service';
import { MessageRealtimeEventsService } from 'src/messages/services/message-realtime-events.service';
import { SessionPresenceService } from 'src/presence/services/session-presence.service';
import { UserPresenceService } from 'src/presence/services/user-presence.service';
import { UserStateService } from 'src/presence/services/user-state.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import { WsSessionGuard } from '../guards/ws-session.guard';
import { createWsAuthMiddleware } from '../middlewares/ws-auth.middleware';

@UseGuards(WsSessionGuard)
@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly accessTokenService: AccessTokenService,
    private readonly sessionRevocationService: SessionRevocationService,
    private readonly sessionPresenceService: SessionPresenceService,
    private readonly userPresenceService: UserPresenceService,
    private readonly userStateService: UserStateService,
    private readonly blocksService: BlocksService,
    private readonly privacyService: PrivacyService,
    private readonly chatAccessService: ChatAccessService,
    private readonly messageRealtimeStateService: MessageRealtimeStateService,
    private readonly markMessagesSeenService: MarkMessagesSeenService,
    private readonly syncDeliveredMessagesService: SyncDeliveredMessagesService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
  ) {}

  afterInit(server: Server): void {
    this.messageRealtimeEventsService.bindServer(server);
    const authMiddleware = createWsAuthMiddleware(
      this.accessTokenService,
      this.sessionRevocationService,
    );

    server.use((socket, next) => {
      void authMiddleware(socket, next);
    });
  }

  async handleConnection(socket: Socket) {
    const currentUser = socket.user;

    if (!currentUser?.id || !currentUser.sessionId) {
      this.logger.warn(
        `Rejecting socket ${socket.id} because auth context is missing`,
      );
      socket.emit('unauthorized', { reason: 'UNAUTHORIZED' });
      socket.disconnect(true);
      return;
    }

    const { id: userId, sessionId } = currentUser;

    const wasOnline = await this.userPresenceService.isUserOnline(userId);

    await this.sessionPresenceService.handleNewSocket(
      sessionId,
      socket,
      this.server,
    );

    await socket.join(`user:${userId}`);
    await this.userPresenceService.addSessionToUser(userId, sessionId);

    await this.syncDeliveredAndBroadcast(userId);

    const presenceHidden = await this.privacyService.isPresenceHidden(userId);

    if (!wasOnline) {
      await this.userStateService.setUserState({
        userId,
        status: 'online',
      });

      if (!presenceHidden) {
        this.server
          .to(`chat:presence:user:${userId}`)
          .emit('chat:presence:update', {
            userId,
            status: 'online',
          });
      }
    }
  }

  @SubscribeMessage('user:unblock')
  handleUserUnblock(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    const currentUserId = socket.user!.id;

    this.server.to(`user:${userId}`).emit('user:unblock', {
      userId: currentUserId,
    });

    return { status: 'success' };
  }

  @SubscribeMessage('user:block')
  handleUserBlock(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    const currentUserId = socket.user!.id;

    this.server.to(`user:${userId}`).emit('user:block', {
      userId: currentUserId,
    });

    return { status: 'success' };
  }

  @SubscribeMessage('chat:presence:subscribe')
  async handlePresenceSubscribe(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    const currentUserId = socket.user!.id;

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      currentUserId,
      userId,
    );

    if (hasBlock) {
      return { status: 'error', message: 'blocked' };
    }

    const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
      this.privacyService.isPresenceHidden(userId),
      this.privacyService.isPresenceHidden(currentUserId),
    ]);

    if (targetPresenceHidden || currentPresenceHidden) {
      return { status: 'error', message: 'presence_hidden' };
    }

    await socket.join(`chat:presence:user:${userId}`);

    return { status: 'success' };
  }

  @SubscribeMessage('chat:presence:unsubscribe')
  async handlePresenceUnsubscribe(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    await socket.leave(`chat:presence:user:${userId}`);

    return { status: 'success' };
  }

  @SubscribeMessage('chat:join')
  async handleChatJoin(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const { chatId } = data;

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    const userId = socket.user!.id;
    await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId);

    await socket.join(`chat:room:${chatId}`);
    await this.messageRealtimeStateService.openChatView(
      userId,
      chatId,
      socket.id,
    );

    return { status: 'success' };
  }

  @SubscribeMessage('chat:leave')
  async handleChatLeave(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const { chatId } = data;

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    const userId = socket.user!.id;

    await socket.leave(`chat:room:${chatId}`);
    await this.messageRealtimeStateService.closeChatView(
      userId,
      chatId,
      socket.id,
    );

    return { status: 'success' };
  }

  @SubscribeMessage('chat:typing')
  async handleChatTyping(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string; isTyping: boolean },
  ) {
    const { chatId, isTyping } = data;

    if (!chatId || typeof isTyping !== 'boolean') {
      return { status: 'error', message: 'invalid payload' };
    }

    const userId = socket.user!.id;
    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      chatId,
      userId,
    );

    if (chat.type === 'PRIVATE') {
      const otherParticipant = chat.participants.find(
        (participant) => participant.userId !== userId,
      );

      if (otherParticipant) {
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(
          userId,
          otherParticipant.userId,
        );

        if (hasBlock) {
          return { status: 'error', message: 'BLOCKED' };
        }
      }
    }

    socket.to(`chat:room:${chatId}`).emit('chat:typing', {
      chatId,
      userId,
      isTyping,
    });

    return { status: 'success' };
  }

  @SubscribeMessage('message:seen')
  async handleMessageSeen(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const { chatId } = data;

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    try {
      const result = await this.markMessagesSeenService.execute({
        chatId,
        userId: socket.user!.id,
      });

      this.messageRealtimeEventsService.emitReceiptUpdates(
        result.realtimeUpdates,
      );

      return {
        status: 'success',
        data: {
          updatedCount: result.updatedCount,
          messageIds: result.messageIds,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: this.resolveWsErrorMessage(error),
      };
    }
  }

  @SubscribeMessage('message:sync-delivered')
  async handleSyncDelivered(@ConnectedSocket() socket: Socket) {
    try {
      const result = await this.syncDeliveredMessagesService.execute(
        socket.user!.id,
      );
      this.messageRealtimeEventsService.emitReceiptUpdates(
        result.realtimeUpdates,
      );

      return {
        status: 'success',
        data: {
          updatedCount: result.updatedCount,
          messageIds: result.messageIds,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: this.resolveWsErrorMessage(error),
      };
    }
  }

  async handleDisconnect(socket: Socket) {
    const currentUser = socket.user;

    if (!currentUser?.id || !currentUser.sessionId) {
      return;
    }

    const { id: userId, sessionId } = currentUser;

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
        this.server
          .to(`chat:presence:user:${userId}`)
          .emit('chat:presence:update', {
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
      this.logger.error(
        `Failed to sync delivered messages for connected user ${userId}`,
        error as Error,
      );
    }
  }

  private resolveWsErrorMessage(error: unknown): string {
    if (error instanceof HttpException) {
      const response = error.getResponse();

      if (typeof response === 'string') {
        return response;
      }

      if (typeof response === 'object' && response && 'message' in response) {
        const message = (response as { message?: unknown }).message;
        if (typeof message === 'string') {
          return message;
        }

        if (Array.isArray(message) && typeof message[0] === 'string') {
          return message[0];
        }
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'FAILED';
  }
}
