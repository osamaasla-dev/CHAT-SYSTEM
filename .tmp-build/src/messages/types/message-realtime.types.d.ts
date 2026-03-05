export type MessageTickState = {
    visibleTicks: 1 | 2;
    isBlue: boolean;
};
export type MessageListItem = {
    id: string;
    chatId: string;
    senderId: string;
    content: string;
    contentType: 'TEXT' | 'IMAGE';
    createdAt: string;
    editedAt: string | null;
    isOwn: boolean;
    isUnread: boolean;
    ticks: MessageTickState;
};
export type MessageRealtimeTarget = {
    userId: string;
    message: MessageListItem;
};
export type MessageReceiptRealtimeUpdate = {
    targetUserId: string;
    chatId: string;
    messageIds: string[];
    ticks: MessageTickState;
};
