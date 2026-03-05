import type { Prisma } from '@prisma/client';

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
