import type { MessageReceiptRealtimeUpdate } from './message-realtime.types';
import type { MessageSummaryRow } from '../repositories/message.repository';
export type MarkMessagesSeenTransactionResult = {
    updatedCount: number;
    messageIds: string[];
    senderGroups: Map<string, MessageSummaryRow[]>;
};
export type MarkMessagesSeenResult = {
    updatedCount: number;
    messageIds: string[];
    realtimeUpdates: MessageReceiptRealtimeUpdate[];
};
