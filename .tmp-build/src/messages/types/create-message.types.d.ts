import type { MessageContentType } from '@prisma/client';
import type { MessageListItem, MessageRealtimeTarget, MessageTickState } from './message-realtime.types';
export type RecipientContext = {
    isOnline: boolean;
    isViewingChat: boolean;
};
export type RecipientContextMap = Map<string, RecipientContext>;
export type CreatedMessageShape = {
    id: string;
    chatId: string;
    senderId: string;
    content: string;
    contentType: MessageContentType;
    createdAt: Date;
    editedAt: Date | null;
};
export type BuildMessageListItemInput = {
    id: string;
    chatId: string;
    senderId: string;
    content: string;
    contentType: MessageContentType;
    createdAt: Date;
    editedAt: Date | null;
    isOwn: boolean;
    isUnread: boolean;
    ticks: MessageTickState;
};
export type CreateMessageResult = {
    message: MessageListItem;
    realtimeTargets: MessageRealtimeTarget[];
    chatId: string;
    senderId: string;
};
