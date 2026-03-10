import { forwardRef, Module } from '@nestjs/common';
import { ChatsController } from './chats.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ChatRepository } from './repositories/chat.repository';
import { ChatParticipantRepository } from './repositories/chat-participant.repository';
import { GetPrivateChatService } from './services/get-private-chat/get-private-chat.service';
import { ClearChatService } from './services/clear-chat.service';
import { UsersModule } from 'src/users/users.module';
import { SessionsModule } from 'src/sessions/sessions.module';
import { ProfileModule } from 'src/users/features/profile/profile.module';
import { MediaModule } from 'src/media/media.module';
import { CommonModule } from 'src/common/common.module';
import { DeleteChatService } from './services/delete-chat.service';
import { UpdateChatNotificationsService } from './services/update-chat-notifications.service';
import { PrivateChatResponseMapper } from './services/get-private-chat/private-chat-response.mapper';
import { ChatAccessService } from './services/shared/chat-access.service';
import { MessagesModule } from 'src/messages/messages.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { GetChatsService } from './services/get-chats/get-chats.service';
import { GetChatsItemMapperService } from './services/get-chats/get-chats-item-mapper.service';
import { GetChatsCollectorService } from './services/get-chats/get-chats-collector.service';
import { GetChatsCursorAnchorService } from './services/get-chats/get-chats-cursor-anchor.service';
import { GetChatsQueryNormalizerService } from './services/get-chats/get-chats-query-normalizer.service';
import { GetChatsResponseBuilderService } from './services/get-chats/get-chats-response-builder.service';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    SessionsModule,
    ProfileModule,
    MediaModule,
    CommonModule,
    NotificationsModule,
    forwardRef(() => MessagesModule),
  ],
  providers: [
    ChatRepository,
    ChatParticipantRepository,
    GetPrivateChatService,
    ClearChatService,
    DeleteChatService,
    UpdateChatNotificationsService,
    PrivateChatResponseMapper,
    ChatAccessService,
    GetChatsService,
    GetChatsItemMapperService,
    GetChatsCollectorService,
    GetChatsCursorAnchorService,
    GetChatsQueryNormalizerService,
    GetChatsResponseBuilderService,
  ],
  controllers: [ChatsController],
  exports: [ChatAccessService],
})
export class ChatsModule {}
