import type { MessageReceiptRealtimeUpdate } from './message-realtime.types';
export type SyncDeliveredGroup = {
    senderId: string;
    chatId: string;
    messageIds: string[];
};
export type SyncDeliveredTransactionResult = {
    updatedCount: number;
    messageIds: string[];
    senderGroups: Map<string, SyncDeliveredGroup>;
};
export type SyncDeliveredMessagesResult = {
    updatedCount: number;
    messageIds: string[];
    realtimeUpdates: MessageReceiptRealtimeUpdate[];
};
