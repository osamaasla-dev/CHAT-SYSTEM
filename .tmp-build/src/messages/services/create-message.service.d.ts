import type { CurrentUserType } from 'src/auth/types/auth.types';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MessageReceiptRepository } from '../repositories/message-receipt.repository';
import { MessageRepository } from '../repositories/message.repository';
import type { CreateMessageResult } from '../types/create-message.types';
import { CreateMessagePresentationService } from './create-message-presentation.service';
import { CreateMessageRecipientContextService } from './create-message-recipient-context.service';
import { CreateMessageReceiptsBuilderService } from './create-message-receipts-builder.service';
import { CreateMessageTicksService } from './create-message-ticks.service';
import { MessageRealtimeEventsService } from './message-realtime-events.service';
export declare class CreateMessageService {
    private readonly messageRepository;
    private readonly messageReceiptRepository;
    private readonly chatAccessService;
    private readonly blocksService;
    private readonly rateLimitService;
    private readonly createMessageRecipientContextService;
    private readonly createMessageTicksService;
    private readonly createMessageReceiptsBuilderService;
    private readonly createMessagePresentationService;
    private readonly messageRealtimeEventsService;
    private readonly logger;
    constructor(messageRepository: MessageRepository, messageReceiptRepository: MessageReceiptRepository, chatAccessService: ChatAccessService, blocksService: BlocksService, rateLimitService: RateLimitService, createMessageRecipientContextService: CreateMessageRecipientContextService, createMessageTicksService: CreateMessageTicksService, createMessageReceiptsBuilderService: CreateMessageReceiptsBuilderService, createMessagePresentationService: CreateMessagePresentationService, messageRealtimeEventsService: MessageRealtimeEventsService);
    execute(params: {
        currentUser: CurrentUserType;
        chatId: string;
        content: string;
    }): Promise<CreateMessageResult>;
    private ensureNoPrivateBlock;
}
