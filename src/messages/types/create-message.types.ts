import type { MessageContentType } from '@prisma/client';
import type {
  MessageListItem,
  MessageReactionItem,
  MessageRealtimeTarget,
  MessageTickState,
} from './message-realtime.types';
import type { NotificationRealtimeTarget } from 'src/notifications/types/notification.types';

export type RecipientContext = {
  isOnline: boolean;
  isViewingChat: boolean;
};

export type RecipientContextMap = Map<string, RecipientContext>;

export type CreatedMessageShape = {
  id: string;
  chatId: string;
  senderId: string;
  clientMessageId: string | null;
  content: string;
  contentType: MessageContentType;
  createdAt: Date;
  editedAt: Date | null;
};

export type BuildMessageListItemInput = {
  id: string;
  chatId: string;
  senderId: string;
  clientMessageId: string | null;
  content: string | null;
  contentType: MessageContentType;
  reactions: MessageReactionItem[];
  createdAt: Date;
  editedAt: Date | null;
  isDeleted: boolean;
  isOwn: boolean;
  isUnread: boolean;
  ticks: MessageTickState;
};

export type CreateMessageResult = {
  message: MessageListItem;
  realtimeTargets: MessageRealtimeTarget[];
  notificationTargets: NotificationRealtimeTarget[];
  chatId: string;
  senderId: string;
};
