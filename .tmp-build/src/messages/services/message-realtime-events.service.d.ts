import type { Server } from 'socket.io';
import type { MessageReceiptRealtimeUpdate, MessageRealtimeTarget } from '../types/message-realtime.types';
export declare class MessageRealtimeEventsService {
    private readonly logger;
    private server;
    bindServer(server: Server): void;
    emitMessageCreated(payload: {
        chatId: string;
        realtimeTargets: MessageRealtimeTarget[];
    }): void;
    emitReceiptUpdates(updates: MessageReceiptRealtimeUpdate[]): void;
}
