import { UserStatus } from '@prisma/client';
export interface MyProfileInfo {
    avatarUrl: string | null;
    username: string;
    name: string;
    email: string;
    hasPassword: boolean;
    status: UserStatus;
    deletedAt: Date | null;
}
export interface ChangeAvatarParams {
    userId: string;
    avatarMediaId: string;
}
export interface ChangeAvatarResult {
    mediaId: string;
    publicId: string;
}
