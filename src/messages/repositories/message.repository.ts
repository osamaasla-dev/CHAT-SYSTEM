import { Injectable } from '@nestjs/common';
import { Message, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

export type MessageSummaryRow = {
  id: string;
  chatId: string;
  senderId: string;
  createdAt: Date;
};

export type ChatMessageWithReceiptsRow = Prisma.MessageGetPayload<{
  include: {
    receipts: {
      select: {
        userId: true;
        deliveredAt: true;
        seenAt: true;
      };
    };
    reactions: {
      select: {
        emoji: true;
        userId: true;
        createdAt: true;
      };
      orderBy: {
        createdAt: 'asc';
      };
    };
  };
}>;

@Injectable()
export class MessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  create(
    data: Prisma.MessageUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Message> {
    return this.getClient(tx).message.create({ data });
  }

  findBySenderChatAndClientMessageId(
    chatId: string,
    senderId: string,
    clientMessageId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Message | null> {
    return this.getClient(tx).message.findFirst({
      where: {
        chatId,
        senderId,
        clientMessageId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  findById(
    messageId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Message | null> {
    return this.getClient(tx).message.findUnique({
      where: { id: messageId },
    });
  }

  findByIdWithReceipts(
    messageId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatMessageWithReceiptsRow | null> {
    return this.getClient(tx).message.findUnique({
      where: {
        id: messageId,
      },
      include: {
        receipts: {
          select: {
            userId: true,
            deliveredAt: true,
            seenAt: true,
          },
        },
        reactions: {
          select: {
            emoji: true,
            userId: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  softDeleteByIdIfNotDeleted(
    messageId: string,
    deletedAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    return this.getClient(tx)
      .message.updateMany({
        where: {
          id: messageId,
          deletedAt: null,
        },
        data: {
          deletedAt,
        },
      })
      .then((result) => result.count > 0);
  }

  updateContentByIdIfNotDeleted(
    messageId: string,
    content: string,
    editedAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    return this.getClient(tx)
      .message.updateMany({
        where: {
          id: messageId,
          deletedAt: null,
        },
        data: {
          content,
          editedAt,
        },
      })
      .then((result) => result.count > 0);
  }

  updateChatLastMessageAt(
    chatId: string,
    lastMessageAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    return this.getClient(tx)
      .chat.update({
        where: { id: chatId },
        data: { lastMessageAt },
        select: { id: true },
      })
      .then(() => undefined);
  }

  findChatMessagesPaginated(
    chatId: string,
    limit: number,
    cursor?: string,
    clearChatAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatMessageWithReceiptsRow[]> {
    return this.getClient(tx).message.findMany({
      where: {
        chatId,
        ...(clearChatAt
          ? {
              createdAt: {
                gt: clearChatAt,
              },
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor } } : {}),
      include: {
        receipts: {
          select: {
            userId: true,
            deliveredAt: true,
            seenAt: true,
          },
        },
        reactions: {
          select: {
            emoji: true,
            userId: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  findSummariesByIds(
    messageIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<MessageSummaryRow[]> {
    if (messageIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.getClient(tx).message.findMany({
      where: {
        id: { in: messageIds },
      },
      select: {
        id: true,
        chatId: true,
        senderId: true,
        createdAt: true,
      },
    });
  }
}
