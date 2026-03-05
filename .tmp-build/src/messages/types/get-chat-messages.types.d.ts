import type { MessageListItem } from './message-realtime.types';
export type GetChatMessagesResult = {
    items: MessageListItem[];
    meta: {
        limit: number;
        nextCursor: string | null;
    };
};
