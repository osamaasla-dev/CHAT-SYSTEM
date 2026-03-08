import { UseGuards } from '@nestjs/common';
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
import { WsSessionGuard } from '../guards/ws-session.guard';
import { ChatGatewayLifecycleService } from './services/chat-gateway-lifecycle.service';
import { ChatGatewayMessageEventsService } from './services/chat-gateway-message-events.service';
import { ChatGatewayPresenceRoomService } from './services/chat-gateway-presence-room.service';
import { ChatGatewayUserEventsService } from './services/chat-gateway-user-events.service';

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
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly chatGatewayLifecycleService: ChatGatewayLifecycleService,
    private readonly chatGatewayUserEventsService: ChatGatewayUserEventsService,
    private readonly chatGatewayPresenceRoomService: ChatGatewayPresenceRoomService,
    private readonly chatGatewayMessageEventsService: ChatGatewayMessageEventsService,
  ) {}

  afterInit(server: Server): void {
    this.chatGatewayLifecycleService.afterInit(server);
  }

  async handleConnection(socket: Socket): Promise<void> {
    await this.chatGatewayLifecycleService.handleConnection(
      this.server,
      socket,
    );
  }

  @SubscribeMessage('user:unblock')
  handleUserUnblock(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    return this.chatGatewayUserEventsService.handleUserUnblock(
      this.server,
      socket,
      data,
    );
  }

  @SubscribeMessage('user:block')
  handleUserBlock(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    return this.chatGatewayUserEventsService.handleUserBlock(
      this.server,
      socket,
      data,
    );
  }

  @SubscribeMessage('chat:presence:subscribe')
  async handlePresenceSubscribe(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    return this.chatGatewayPresenceRoomService.handlePresenceSubscribe(
      socket,
      data,
    );
  }

  @SubscribeMessage('chat:presence:unsubscribe')
  async handlePresenceUnsubscribe(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { userId: string },
  ) {
    return this.chatGatewayPresenceRoomService.handlePresenceUnsubscribe(
      socket,
      data,
    );
  }

  @SubscribeMessage('chat:join')
  async handleChatJoin(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    return this.chatGatewayPresenceRoomService.handleChatJoin(socket, data);
  }

  @SubscribeMessage('chat:leave')
  async handleChatLeave(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    return this.chatGatewayPresenceRoomService.handleChatLeave(socket, data);
  }

  @SubscribeMessage('chat:typing')
  async handleChatTyping(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string; isTyping: boolean },
  ) {
    return this.chatGatewayPresenceRoomService.handleChatTyping(socket, data);
  }

  @SubscribeMessage('message:seen')
  async handleMessageSeen(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    return this.chatGatewayMessageEventsService.handleMessageSeen(socket, data);
  }

  @SubscribeMessage('message:sync-delivered')
  async handleSyncDelivered(@ConnectedSocket() socket: Socket) {
    return this.chatGatewayMessageEventsService.handleSyncDelivered(socket);
  }

  async handleDisconnect(socket: Socket): Promise<void> {
    await this.chatGatewayLifecycleService.handleDisconnect(
      this.server,
      socket,
    );
  }
}
