import type { ChatListCursorAnchor } from '../repositories/chat.repository';
import type { ChatListCursorValue } from '../utils/chat-list-cursor.util';
import type { ChatListFilter, ChatListItem } from './chat.types';

export interface GetChatsExecuteParams {
  userId: string;
  limit?: number;
  cursor?: string;
  search?: string;
  filter?: ChatListFilter;
}

export interface GetChatsQuery {
  userId: string;
  limit: number;
  search: string | null;
  filter: ChatListFilter;
  cursor: ChatListCursorValue | null;
}

export interface CollectChatItemsParams {
  userId: string;
  limit: number;
  search: string | null;
  filter: ChatListFilter;
  cursorAnchor: ChatListCursorAnchor | null;
}

export interface CollectChatItemsResult {
  items: ChatListItem[];
  cursorAnchors: ChatListCursorAnchor[];
}
