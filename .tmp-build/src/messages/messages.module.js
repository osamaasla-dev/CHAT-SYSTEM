"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesModule = void 0;
const common_1 = require("@nestjs/common");
const messages_controller_1 = require("./messages.controller");
const common_module_1 = require("src/common/common.module");
const blocks_module_1 = require("src/blocks/blocks.module");
const message_repository_1 = require("./repositories/message.repository");
const message_receipt_repository_1 = require("./repositories/message-receipt.repository");
const create_message_service_1 = require("./services/create-message.service");
const get_chat_messages_service_1 = require("./services/get-chat-messages.service");
const mark_messages_seen_service_1 = require("./services/mark-messages-seen.service");
const chats_module_1 = require("src/chats/chats.module");
const presence_module_1 = require("src/presence/presence.module");
const redis_module_1 = require("src/redis/redis.module");
const message_realtime_state_service_1 = require("./services/message-realtime-state.service");
const privacy_module_1 = require("src/settings/features/privacy/privacy.module");
const message_receipt_visibility_service_1 = require("./services/message-receipt-visibility.service");
const sync_delivered_messages_service_1 = require("./services/sync-delivered-messages.service");
const prisma_module_1 = require("src/prisma/prisma.module");
const message_realtime_events_service_1 = require("./services/message-realtime-events.service");
const create_message_recipient_context_service_1 = require("./services/create-message-recipient-context.service");
const create_message_ticks_service_1 = require("./services/create-message-ticks.service");
const create_message_receipts_builder_service_1 = require("./services/create-message-receipts-builder.service");
const create_message_presentation_service_1 = require("./services/create-message-presentation.service");
const get_chat_messages_presentation_service_1 = require("./services/get-chat-messages-presentation.service");
const mark_messages_seen_validation_service_1 = require("./services/mark-messages-seen-validation.service");
const mark_messages_seen_grouping_service_1 = require("./services/mark-messages-seen-grouping.service");
const sync_delivered_grouping_service_1 = require("./services/sync-delivered-grouping.service");
const message_receipt_realtime_update_service_1 = require("./services/message-receipt-realtime-update.service");
const sessions_module_1 = require("src/sessions/sessions.module");
let MessagesModule = class MessagesModule {
};
exports.MessagesModule = MessagesModule;
exports.MessagesModule = MessagesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            sessions_module_1.SessionsModule,
            prisma_module_1.PrismaModule,
            common_module_1.CommonModule,
            privacy_module_1.PrivacyModule,
            blocks_module_1.BlocksModule,
            chats_module_1.ChatsModule,
            presence_module_1.PresenceModule,
            redis_module_1.RedisModule,
        ],
        controllers: [messages_controller_1.MessagesController],
        providers: [
            message_repository_1.MessageRepository,
            message_receipt_repository_1.MessageReceiptRepository,
            create_message_service_1.CreateMessageService,
            get_chat_messages_service_1.GetChatMessagesService,
            mark_messages_seen_service_1.MarkMessagesSeenService,
            message_realtime_state_service_1.MessageRealtimeStateService,
            message_realtime_events_service_1.MessageRealtimeEventsService,
            message_receipt_visibility_service_1.MessageReceiptVisibilityService,
            sync_delivered_messages_service_1.SyncDeliveredMessagesService,
            create_message_recipient_context_service_1.CreateMessageRecipientContextService,
            create_message_ticks_service_1.CreateMessageTicksService,
            create_message_receipts_builder_service_1.CreateMessageReceiptsBuilderService,
            create_message_presentation_service_1.CreateMessagePresentationService,
            get_chat_messages_presentation_service_1.GetChatMessagesPresentationService,
            mark_messages_seen_validation_service_1.MarkMessagesSeenValidationService,
            mark_messages_seen_grouping_service_1.MarkMessagesSeenGroupingService,
            sync_delivered_grouping_service_1.SyncDeliveredGroupingService,
            message_receipt_realtime_update_service_1.MessageReceiptRealtimeUpdateService,
        ],
        exports: [
            message_realtime_state_service_1.MessageRealtimeStateService,
            create_message_service_1.CreateMessageService,
            mark_messages_seen_service_1.MarkMessagesSeenService,
            sync_delivered_messages_service_1.SyncDeliveredMessagesService,
            message_realtime_events_service_1.MessageRealtimeEventsService,
        ],
    })
], MessagesModule);
//# sourceMappingURL=messages.module.js.map