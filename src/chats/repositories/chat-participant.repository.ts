import { Injectable } from '@nestjs/common';
import { ChatParticipant, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatParticipantRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  update(
    where: Prisma.ChatParticipantWhereUniqueInput,
    data: Prisma.ChatParticipantUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatParticipant> {
    return this.getClient(tx).chatParticipant.update({ where, data });
  }

  updateMany(
    where: Prisma.ChatParticipantWhereInput,
    data: Prisma.ChatParticipantUpdateManyMutationInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    return this.getClient(tx).chatParticipant.updateMany({
      where,
      data,
    });
  }

  restoreDeletedParticipants(
    chatId: string,
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    if (userIds.length === 0) {
      return Promise.resolve({ count: 0 });
    }

    return this.updateMany(
      {
        chatId,
        userId: {
          in: userIds,
        },
        deletedAt: {
          not: null,
        },
      },
      {
        deletedAt: null,
      },
      tx,
    );
  }

  incrementUnreadCountForUsers(
    chatId: string,
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    if (userIds.length === 0) {
      return Promise.resolve({ count: 0 });
    }

    return this.updateMany(
      {
        chatId,
        userId: {
          in: userIds,
        },
        deletedAt: null,
      },
      {
        unreadCount: {
          increment: 1,
        },
      },
      tx,
    );
  }
}
