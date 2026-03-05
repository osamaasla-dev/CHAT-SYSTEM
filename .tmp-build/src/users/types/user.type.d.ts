import { Prisma, PrivacyLevel, User } from '@prisma/client';
export type FindAllResponse = {
    items: User[];
    meta: {
        limit: number;
        nextCursor: string | null;
    };
};
export type SearchUserQueryResult = Prisma.UserGetPayload<{
    select: {
        id: true;
        name: true;
        username: true;
        avatarMediaId: true;
        avatarMedia: {
            select: {
                publicId: true;
            };
        };
        status: true;
        blocksInitiated: {
            select: {
                id: true;
            };
        };
        blocksReceived: {
            select: {
                id: true;
            };
        };
        contactsReceived: {
            select: {
                id: true;
            };
        };
    };
}>;
export interface UserWithAvatarPrivacyAndContact {
    id: string;
    settings: {
        avatarVisibility: PrivacyLevel;
    } | null;
    contactsOwned: {
        id: string;
    }[];
}
