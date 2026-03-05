import { Module } from '@nestjs/common';
import { ChatsController } from './chats.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ChatRepository } from './repositories/chat.repository';
import { ChatParticipantRepository } from './repositories/chat-participant.repository';
import { GetPrivateChatService } from './services/get-private-chat.service';
import { ClearChatService } from './services/clear-chat.service';
import { UsersModule } from 'src/users/users.module';
import { SessionsModule } from 'src/sessions/sessions.module';
import { ProfileModule } from 'src/users/features/profile/profile.module';
import { MediaModule } from 'src/media/media.module';
import { CommonModule } from 'src/common/common.module';
import { DeleteChatService } from './services/delete-chat.service';
import { UpdateChatNotificationsService } from './services/update-chat-notifications.service';
import { PrivateChatResponseMapper } from './services/private-chat-response.mapper';
import { ChatAccessService } from './services/chat-access.service';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    SessionsModule,
    ProfileModule,
    MediaModule,
    CommonModule,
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
  ],
  controllers: [ChatsController],
  exports: [ChatAccessService],
})
export class ChatsModule {}
