export type MessageTickState = {
  visibleTicks: 1 | 2;
  isBlue: boolean;
};

export type MessageReactionItem = {
  emoji: string;
  count: number;
  reactedByMe: boolean;
};

export type MessageListItem = {
  id: string;
  chatId: string;
  senderId: string;
  clientMessageId: string | null;
  content: string | null;
  contentType: 'TEXT' | 'IMAGE';
  reactions: MessageReactionItem[];
  createdAt: string;
  editedAt: string | null;
  isDeleted: boolean;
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

export type MessageDeletedRealtimeUpdate = {
  targetUserId: string;
  chatId: string;
  messageId: string;
  deletedAt: string;
};

export type MessageEditedRealtimeUpdate = {
  targetUserId: string;
  chatId: string;
  messageId: string;
  content: string;
  editedAt: string;
};

export type MessageReactionRealtimeUpdate = {
  targetUserId: string;
  chatId: string;
  messageId: string;
  reactions: MessageReactionItem[];
};
