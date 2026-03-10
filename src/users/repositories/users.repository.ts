import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, User } from '@prisma/client';
import type {
  SearchUserQueryResult,
  UserWithAvatarPrivacyAndContact,
} from '../types/user.type';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  findMany(
    args: Prisma.UserFindManyArgs,
    tx?: Prisma.TransactionClient,
  ): Promise<User[]> {
    return this.getClient(tx).user.findMany(args);
  }

  findUnique(
    where: Prisma.UserWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<User | null> {
    return this.getClient(tx).user.findUnique({ where });
  }

  findByIdWithAvatarMedia(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<
    | (User & {
        avatarMedia: {
          publicId: string;
        } | null;
      })
    | null
  > {
    return this.getClient(tx).user.findUnique({
      where: { id },
      include: {
        avatarMedia: {
          select: {
            publicId: true,
          },
        },
      },
    });
  }

  findUserWithAvatarPrivacyAndContact(
    ownerId: string,
    viewerId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserWithAvatarPrivacyAndContact | null> {
    return this.getClient(tx).user.findFirst({
      where: {
        id: ownerId,
        blocksInitiated: {
          none: {
            blockedId: viewerId,
          },
        },
        blocksReceived: {
          none: {
            blockerId: viewerId,
          },
        },
      },
      select: {
        id: true,
        settings: {
          select: {
            avatarVisibility: true,
          },
        },
        contactsOwned: {
          where: { contactId: viewerId },
          select: { id: true },
        },
      },
    }) as Promise<UserWithAvatarPrivacyAndContact | null>;
  }

  findForUsernameSearch(
    username: string,
    requesterId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<SearchUserQueryResult | null> {
    return this.getClient(tx).user.findFirst({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        avatarMediaId: true,
        avatarMedia: {
          select: {
            publicId: true,
          },
        },
        status: true,
        blocksInitiated: {
          where: { blockedId: requesterId },
          select: { id: true },
        },
        blocksReceived: {
          where: { blockerId: requesterId },
          select: { id: true },
        },
        contactsReceived: {
          where: { ownerId: requesterId },
          select: { id: true },
        },
      },
    });
  }

  create(
    data: Prisma.UserUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<User> {
    return this.getClient(tx).user.create({ data });
  }

  update(
    where: Prisma.UserWhereUniqueInput,
    data: Prisma.UserUncheckedUpdateInput,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).user.update({ where, data });
  }

  delete(where: Prisma.UserWhereUniqueInput, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).user.delete({ where });
  }
}
