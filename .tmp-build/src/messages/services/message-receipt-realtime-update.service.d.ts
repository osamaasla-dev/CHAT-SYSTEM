import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';
import type { MessageReceiptRealtimeUpdate } from '../types/message-realtime.types';
import type { SyncDeliveredGroup } from '../types/sync-delivered-messages.types';
import type { MessageSummaryRow } from '../repositories/message.repository';
export declare class MessageReceiptRealtimeUpdateService {
    private readonly messageReceiptVisibilityService;
    constructor(messageReceiptVisibilityService: MessageReceiptVisibilityService);
    buildSeenUpdates(params: {
        senderGroups: Map<string, MessageSummaryRow[]>;
        chatId: string;
        recipientId: string;
    }): Promise<MessageReceiptRealtimeUpdate[]>;
    buildDeliveredUpdates(params: {
        senderGroups: Map<string, SyncDeliveredGroup>;
    }): MessageReceiptRealtimeUpdate[];
}
