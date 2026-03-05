import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, User } from '@prisma/client';
import type { SearchUserQueryResult, UserWithAvatarPrivacyAndContact } from '../types/user.type';
export declare class UsersRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    findMany(args: Prisma.UserFindManyArgs, tx?: Prisma.TransactionClient): Promise<User[]>;
    findUnique(where: Prisma.UserWhereUniqueInput, tx?: Prisma.TransactionClient): Promise<User | null>;
    findByIdWithAvatarMedia(id: string, tx?: Prisma.TransactionClient): Promise<(User & {
        avatarMedia: {
            publicId: string;
        } | null;
    }) | null>;
    findUserWithAvatarPrivacyAndContact(ownerId: string, viewerId: string, tx?: Prisma.TransactionClient): Promise<UserWithAvatarPrivacyAndContact | null>;
    findForUsernameSearch(username: string, requesterId: string, tx?: Prisma.TransactionClient): Promise<SearchUserQueryResult | null>;
    create(data: Prisma.UserUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<User>;
    update(where: Prisma.UserWhereUniqueInput, data: Prisma.UserUncheckedUpdateInput, tx?: Prisma.TransactionClient): Prisma.Prisma__UserClient<{
        name: string;
        id: string;
        username: string;
        email: string;
        password: string | null;
        avatarMediaId: string | null;
        role: import("@prisma/client").$Enums.UserRole;
        emailVerifiedAt: Date | null;
        emailVerificationToken: string | null;
        emailVerificationExpiresAt: Date | null;
        pendingEmail: string | null;
        resetPasswordToken: string | null;
        resetPasswordExpiresAt: Date | null;
        passwordChangedAt: Date | null;
        status: import("@prisma/client").$Enums.UserStatus;
        lastLoginAt: Date | null;
        statusMessage: string | null;
        emojiStatus: string | null;
        presenceStatus: import("@prisma/client").$Enums.PresenceStatus;
        lastSeenAt: Date | null;
        deletedAt: Date | null;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    delete(where: Prisma.UserWhereUniqueInput, tx?: Prisma.TransactionClient): Prisma.Prisma__UserClient<{
        name: string;
        id: string;
        username: string;
        email: string;
        password: string | null;
        avatarMediaId: string | null;
        role: import("@prisma/client").$Enums.UserRole;
        emailVerifiedAt: Date | null;
        emailVerificationToken: string | null;
        emailVerificationExpiresAt: Date | null;
        pendingEmail: string | null;
        resetPasswordToken: string | null;
        resetPasswordExpiresAt: Date | null;
        passwordChangedAt: Date | null;
        status: import("@prisma/client").$Enums.UserStatus;
        lastLoginAt: Date | null;
        statusMessage: string | null;
        emojiStatus: string | null;
        presenceStatus: import("@prisma/client").$Enums.PresenceStatus;
        lastSeenAt: Date | null;
        deletedAt: Date | null;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
}
