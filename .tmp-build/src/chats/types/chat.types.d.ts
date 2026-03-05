import type { Prisma } from '@prisma/client';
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
