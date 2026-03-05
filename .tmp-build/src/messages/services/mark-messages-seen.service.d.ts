import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { MessageReceiptRepository } from '../repositories/message-receipt.repository';
import { MessageRepository } from '../repositories/message.repository';
import { MessageReceiptRealtimeUpdateService } from './message-receipt-realtime-update.service';
import { MarkMessagesSeenGroupingService } from './mark-messages-seen-grouping.service';
import { MarkMessagesSeenValidationService } from './mark-messages-seen-validation.service';
import type { MarkMessagesSeenResult } from '../types/mark-messages-seen.types';
export declare class MarkMessagesSeenService {
    private readonly chatAccessService;
    private readonly messageRepository;
    private readonly messageReceiptRepository;
    private readonly markMessagesSeenValidationService;
    private readonly markMessagesSeenGroupingService;
    private readonly messageReceiptRealtimeUpdateService;
    private readonly logger;
    constructor(chatAccessService: ChatAccessService, messageRepository: MessageRepository, messageReceiptRepository: MessageReceiptRepository, markMessagesSeenValidationService: MarkMessagesSeenValidationService, markMessagesSeenGroupingService: MarkMessagesSeenGroupingService, messageReceiptRealtimeUpdateService: MessageReceiptRealtimeUpdateService);
    execute(params: {
        chatId: string;
        userId: string;
    }): Promise<MarkMessagesSeenResult>;
}
