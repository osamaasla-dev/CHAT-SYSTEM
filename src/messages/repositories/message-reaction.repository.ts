import { Injectable } from '@nestjs/common';
import { MessageReaction, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

export type MessageReactionRow = Pick<
  MessageReaction,
  'id' | 'messageId' | 'userId' | 'emoji' | 'createdAt'
>;

export type MessageReactionWithUserRow = {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    avatarMedia: {
      publicId: string;
    } | null;
  };
};

export type MessageReactionEmojiCountRow = {
  emoji: string;
  count: number;
  lastReactedAt: Date;
};

@Injectable()
export class MessageReactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  findByMessageAndUser(
    messageId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReaction | null> {
    return this.getClient(tx).messageReaction.findFirst({
      where: {
        messageId,
        userId,
      },
    });
  }

  findByMessageAndUserWithUser(
    messageId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReactionWithUserRow | null> {
    return this.getClient(tx).messageReaction.findFirst({
      where: {
        messageId,
        userId,
      },
      select: {
        id: true,
        messageId: true,
        userId: true,
        emoji: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            avatarMedia: {
              select: {
                publicId: true,
              },
            },
          },
        },
      },
    });
  }

  create(
    data: Prisma.MessageReactionUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReaction> {
    return this.getClient(tx).messageReaction.create({ data });
  }

  deleteById(id: string, tx?: Prisma.TransactionClient): Promise<void> {
    return this.getClient(tx)
      .messageReaction.delete({
        where: { id },
        select: { id: true },
      })
      .then(() => undefined);
  }

  updateEmojiById(
    id: string,
    emoji: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    return this.getClient(tx)
      .messageReaction.update({
        where: { id },
        data: {
          emoji,
        },
        select: { id: true },
      })
      .then(() => undefined);
  }

  findByMessageId(
    messageId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReactionRow[]> {
    return this.getClient(tx).messageReaction.findMany({
      where: {
        messageId,
      },
      select: {
        id: true,
        messageId: true,
        userId: true,
        emoji: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  findByMessageIdPaginatedWithUsers(
    params: {
      messageId: string;
      limit: number;
      cursor?: string;
      emoji?: string;
      excludeUserId?: string;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReactionWithUserRow[]> {
    const { messageId, limit, cursor, emoji, excludeUserId } = params;

    const where: Prisma.MessageReactionWhereInput = {
      messageId,
    };

    if (emoji) {
      where.emoji = emoji;
    }

    if (excludeUserId) {
      where.userId = {
        not: excludeUserId,
      };
    }

    return this.getClient(tx).messageReaction.findMany({
      where,
      select: {
        id: true,
        messageId: true,
        userId: true,
        emoji: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            avatarMedia: {
              select: {
                publicId: true,
              },
            },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      ...(cursor
        ? {
            cursor: {
              id: cursor,
            },
            skip: 1,
          }
        : {}),
    });
  }

  async findEmojiCountsByMessageId(
    messageId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReactionEmojiCountRow[]> {
    const grouped = await this.getClient(tx).messageReaction.groupBy({
      by: ['emoji'],
      where: {
        messageId,
      },
      _count: {
        _all: true,
      },
      _max: {
        createdAt: true,
      },
    });

    return grouped
      .map((item) => ({
        emoji: item.emoji,
        count: item._count._all,
        lastReactedAt: item._max.createdAt ?? new Date(0),
      }))
      .sort(
        (left, right) =>
          right.lastReactedAt.getTime() - left.lastReactedAt.getTime(),
      );
  }
}
