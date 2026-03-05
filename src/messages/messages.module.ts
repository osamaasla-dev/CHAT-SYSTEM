import { Module } from '@nestjs/common';
import { MessagesController } from './messages.controller';
import { CommonModule } from 'src/common/common.module';
import { BlocksModule } from 'src/blocks/blocks.module';
import { MessageRepository } from './repositories/message.repository';
import { MessageReceiptRepository } from './repositories/message-receipt.repository';
import { MessageReactionRepository } from './repositories/message-reaction.repository';
import { CreateMessageService } from './services/create-message.service';
import { DeleteMessageService } from './services/delete-message.service';
import { GetChatMessagesService } from './services/get-chat-messages.service';
import { MarkMessagesSeenService } from './services/mark-messages-seen.service';
import { ChatsModule } from 'src/chats/chats.module';
import { PresenceModule } from 'src/presence/presence.module';
import { RedisModule } from 'src/redis/redis.module';
import { MessageRealtimeStateService } from './services/message-realtime-state.service';
import { PrivacyModule } from 'src/settings/features/privacy/privacy.module';
import { MessageReceiptVisibilityService } from './services/message-receipt-visibility.service';
import { SyncDeliveredMessagesService } from './services/sync-delivered-messages.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MessageRealtimeEventsService } from './services/message-realtime-events.service';
import { CreateMessageRecipientContextService } from './services/create-message-recipient-context.service';
import { CreateMessageTicksService } from './services/create-message-ticks.service';
import { CreateMessageReceiptsBuilderService } from './services/create-message-receipts-builder.service';
import { CreateMessagePresentationService } from './services/create-message-presentation.service';
import { GetChatMessagesPresentationService } from './services/get-chat-messages-presentation.service';
import { MarkMessagesSeenValidationService } from './services/mark-messages-seen-validation.service';
import { MarkMessagesSeenGroupingService } from './services/mark-messages-seen-grouping.service';
import { SyncDeliveredGroupingService } from './services/sync-delivered-grouping.service';
import { MessageReceiptRealtimeUpdateService } from './services/message-receipt-realtime-update.service';
import { SessionsModule } from 'src/sessions/sessions.module';
import { EditMessageService } from './services/edit-message.service';
import { MessageReactionPresentationService } from './services/message-reaction-presentation.service';
import { ToggleMessageReactionService } from './services/toggle-message-reaction.service';
import { ToggleMessageReactionValidationService } from './services/toggle-message-reaction-validation.service';
import { ToggleMessageReactionWriteService } from './services/toggle-message-reaction-write.service';
import { GetMessageReactionsService } from './services/get-message-reactions.service';
import { GetMessageReactionsValidationService } from './services/get-message-reactions-validation.service';
import { GetMessageReactionsPresentationService } from './services/get-message-reactions-presentation.service';
import { ProfileModule } from 'src/users/features/profile/profile.module';
import { MediaModule } from 'src/media/media.module';

@Module({
  imports: [
    SessionsModule,
    PrismaModule,
    CommonModule,
    PrivacyModule,
    BlocksModule,
    ChatsModule,
    PresenceModule,
    RedisModule,
    ProfileModule,
    MediaModule,
  ],
  controllers: [MessagesController],
  providers: [
    MessageRepository,
    MessageReceiptRepository,
    MessageReactionRepository,
    CreateMessageService,
    DeleteMessageService,
    GetChatMessagesService,
    MarkMessagesSeenService,
    MessageRealtimeStateService,
    MessageRealtimeEventsService,
    MessageReceiptVisibilityService,
    SyncDeliveredMessagesService,
    CreateMessageRecipientContextService,
    CreateMessageTicksService,
    CreateMessageReceiptsBuilderService,
    CreateMessagePresentationService,
    GetChatMessagesPresentationService,
    MessageReactionPresentationService,
    MarkMessagesSeenValidationService,
    MarkMessagesSeenGroupingService,
    SyncDeliveredGroupingService,
    MessageReceiptRealtimeUpdateService,
    EditMessageService,
    ToggleMessageReactionValidationService,
    ToggleMessageReactionWriteService,
    ToggleMessageReactionService,
    GetMessageReactionsValidationService,
    GetMessageReactionsPresentationService,
    GetMessageReactionsService,
  ],
  exports: [
    MessageRealtimeStateService,
    CreateMessageService,
    MarkMessagesSeenService,
    SyncDeliveredMessagesService,
    MessageRealtimeEventsService,
  ],
})
export class MessagesModule {}
