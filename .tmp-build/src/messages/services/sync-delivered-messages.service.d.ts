import { MessageReceiptRepository } from '../repositories/message-receipt.repository';
import { MessageRepository } from '../repositories/message.repository';
import { MessageReceiptRealtimeUpdateService } from './message-receipt-realtime-update.service';
import { SyncDeliveredGroupingService } from './sync-delivered-grouping.service';
import type { SyncDeliveredMessagesResult } from '../types/sync-delivered-messages.types';
export declare class SyncDeliveredMessagesService {
    private readonly messageRepository;
    private readonly messageReceiptRepository;
    private readonly syncDeliveredGroupingService;
    private readonly messageReceiptRealtimeUpdateService;
    private readonly logger;
    constructor(messageRepository: MessageRepository, messageReceiptRepository: MessageReceiptRepository, syncDeliveredGroupingService: SyncDeliveredGroupingService, messageReceiptRealtimeUpdateService: MessageReceiptRealtimeUpdateService);
    execute(userId: string): Promise<SyncDeliveredMessagesResult>;
}
