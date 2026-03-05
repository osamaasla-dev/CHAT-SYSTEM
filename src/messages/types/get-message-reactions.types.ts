export type MessageReactionListItem = {
  reactionId: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  emoji: string;
  createdAt: string;
  isMe: boolean;
};

export type MessageReactionTabItem = {
  emoji: string;
  count: number;
};

export type GetMessageReactionsResult = {
  messageId: string;
  chatId: string;
  filterEmoji: string | null;
  myReaction: MessageReactionListItem | null;
  tabs: {
    totalCount: number;
    items: MessageReactionTabItem[];
  };
  items: MessageReactionListItem[];
  meta: {
    limit: number;
    nextCursor: string | null;
  };
};
