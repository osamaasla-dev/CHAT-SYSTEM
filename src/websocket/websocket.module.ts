import { Module } from '@nestjs/common';
import { ChatGateway } from './chat/chat.gateway';
import { WsSessionGuard } from './guards/ws-session.guard';
import { SessionsModule } from 'src/sessions/sessions.module';
import { TokenModule } from 'src/auth/modules/token/token.module';
import { PresenceModule } from 'src/presence/presence.module';
import { BlocksModule } from 'src/blocks/blocks.module';
import { PrivacyModule } from 'src/settings/features/privacy/privacy.module';
import { ChatsModule } from 'src/chats/chats.module';
import { MessagesModule } from 'src/messages/messages.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { ChatGatewayLifecycleService } from './chat/services/chat-gateway-lifecycle.service';
import { ChatGatewayMessageEventsService } from './chat/services/chat-gateway-message-events.service';
import { ChatGatewayPresenceRoomService } from './chat/services/chat-gateway-presence-room.service';
import { ChatGatewayUserEventsService } from './chat/services/chat-gateway-user-events.service';

@Module({
  imports: [
    SessionsModule,
    TokenModule,
    PresenceModule,
    BlocksModule,
    PrivacyModule,
    ChatsModule,
    MessagesModule,
    NotificationsModule,
  ],
  providers: [
    ChatGateway,
    WsSessionGuard,
    ChatGatewayLifecycleService,
    ChatGatewayUserEventsService,
    ChatGatewayPresenceRoomService,
    ChatGatewayMessageEventsService,
  ],
})
export class WebsocketModule {}
