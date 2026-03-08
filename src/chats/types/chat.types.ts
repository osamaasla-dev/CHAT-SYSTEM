import type { MessageContentType, Prisma } from '@prisma/client';
import type { MessageTickState } from 'src/messages/types/message-realtime.types';

// Private chat with the other participant's basic public profile
export type PrivateChatWithOtherParticipant = Prisma.ChatGetPayload<{
  include: {
    participants: {
      include: {
        user: {
          select: {
            id: true;
            name: true;
            username: true;
            avatarMedia: {
              select: {
                publicId: true;
              };
            };
            status: true;
            blocksReceived: {
              select: {
                id: true;
              };
            };
            blocksInitiated: {
              select: {
                id: true;
              };
            };
          };
        };
      };
    };
  };
}>;

// DTO shape returned to the frontend for a private chat
export interface PrivateChatResponse {
  id: string;
  createdAt: string;
  notificationsMuted: boolean;
  muteUntil: string | null;
  otherUser: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string | null;
    status: string | null;
    isBlockedByMe: boolean;
    isBlockedByOther: boolean;
  };
}

export type PrivateChatListRow = Prisma.ChatGetPayload<{
  include: {
    participants: {
      include: {
        user: {
          select: {
            id: true;
            name: true;
            username: true;
            avatarMedia: {
              select: {
                publicId: true;
              };
            };
            settings: {
              select: {
                avatarVisibility: true;
              };
            };
            contactsOwned: {
              select: {
                id: true;
              };
            };
            status: true;
            blocksReceived: {
              select: {
                id: true;
              };
            };
            blocksInitiated: {
              select: {
                id: true;
              };
            };
          };
        };
      };
    };
  };
}>;

export type ChatListFilter = 'ALL' | 'UNREAD';

export interface ChatListLastMessageItem {
  id: string;
  senderId: string;
  content: string | null;
  contentType: MessageContentType;
  createdAt: string;
  isDeleted: boolean;
  ticks: MessageTickState;
}

export interface ChatListItem {
  id: string;
  createdAt: string;
  notificationsMuted: boolean;
  muteUntil: string | null;
  unreadCount: number;
  lastMessage: ChatListLastMessageItem | null;
  otherUser: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string | null;
    status: string | null;
    isBlockedByMe: boolean;
    isBlockedByOther: boolean;
  };
}

export interface ChatListResult {
  items: ChatListItem[];
  meta: {
    limit: number;
    nextCursor: string | null;
  };
}
