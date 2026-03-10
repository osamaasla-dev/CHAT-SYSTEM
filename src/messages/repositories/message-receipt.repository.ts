import { Injectable } from '@nestjs/common';
import { MessageReceipt, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import type { ChatListMessageFilter } from './message.repository';

export type PendingSeenReceiptRow = {
  messageId: string;
};

export type PendingDeliveryReceiptRow = {
  messageId: string;
  message: {
    chatId: string;
    senderId: string;
  };
};

export type ChatUnreadCountRow = {
  chatId: string;
  unreadCount: number | bigint;
};

@Injectable()
export class MessageReceiptRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  createMany(
    data: Prisma.MessageReceiptUncheckedCreateInput[],
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).messageReceipt.createMany({ data });
  }

  findByMessageAndUser(
    messageId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReceipt | null> {
    return this.getClient(tx).messageReceipt.findUnique({
      where: {
        messageId_userId: { messageId, userId },
      },
    });
  }

  markMessagesSeenInChatForUser(
    chatId: string,
    userId: string,
    seenAt: Date,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).messageReceipt.updateMany({
      where: {
        userId,
        message: {
          chatId,
          deletedAt: null,
          senderId: {
            not: userId,
          },
        },
        seenAt: null,
      },
      data: {
        seenAt,
      },
    });
  }

  updateOne(
    messageId: string,
    userId: string,
    data: Prisma.MessageReceiptUncheckedUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<MessageReceipt> {
    return this.getClient(tx).messageReceipt.update({
      where: {
        messageId_userId: {
          messageId,
          userId,
        },
      },
      data,
    });
  }

  findPendingMessageIdsToMarkSeen(
    chatId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<PendingSeenReceiptRow[]> {
    return this.getClient(tx).messageReceipt.findMany({
      where: {
        userId,
        seenAt: null,
        message: {
          chatId,
          deletedAt: null,
          senderId: {
            not: userId,
          },
        },
      },
      select: {
        messageId: true,
      },
    });
  }

  findPendingDeliveriesForUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<PendingDeliveryReceiptRow[]> {
    return this.getClient(tx).messageReceipt.findMany({
      where: {
        userId,
        deliveredAt: null,
        seenAt: null,
        message: {
          deletedAt: null,
          senderId: {
            not: userId,
          },
        },
      },
      select: {
        messageId: true,
        message: {
          select: {
            chatId: true,
            senderId: true,
          },
        },
      },
    });
  }

  markMessagesDeliveredForUser(
    userId: string,
    deliveredAt: Date,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).messageReceipt.updateMany({
      where: {
        userId,
        deliveredAt: null,
        seenAt: null,
        message: {
          deletedAt: null,
          senderId: {
            not: userId,
          },
        },
      },
      data: {
        deliveredAt,
      },
    });
  }

  countUnreadIncomingInChatForUser(
    chatId: string,
    userId: string,
    clearChatAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).messageReceipt.count({
      where: {
        userId,
        seenAt: null,
        message: {
          chatId,
          deletedAt: null,
          senderId: {
            not: userId,
          },
          ...(clearChatAt
            ? {
                createdAt: {
                  gt: clearChatAt,
                },
              }
            : {}),
        },
      },
    });
  }

  countUnreadIncomingInChatsForUser(
    chatFilters: ChatListMessageFilter[],
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatUnreadCountRow[]> {
    if (chatFilters.length === 0) {
      return Promise.resolve([]);
    }

    const values = Prisma.join(
      chatFilters.map(
        (item) => Prisma.sql`(${item.chatId}, ${item.clearChatAt})`,
      ),
    );

    return this.getClient(tx).$queryRaw<ChatUnreadCountRow[]>(Prisma.sql`
      WITH chat_filters(chatId, clearChatAt) AS (
        VALUES ${values}
      )
      SELECT
        m.chatId AS chatId,
        COUNT(mr.messageId) AS unreadCount
      FROM "MessageReceipt" AS mr
      INNER JOIN "Message" AS m
        ON m.id = mr.messageId
      INNER JOIN chat_filters AS cf
        ON cf.chatId = m.chatId
      WHERE mr.userId = ${userId}
        AND mr.seenAt IS NULL
        AND m.deletedAt IS NULL
        AND m.senderId <> ${userId}
        AND (cf.clearChatAt IS NULL OR m.createdAt > cf.clearChatAt)
      GROUP BY m.chatId
    `);
  }
}
