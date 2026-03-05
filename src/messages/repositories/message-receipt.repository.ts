import { Injectable } from '@nestjs/common';
import { MessageReceipt, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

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

@Injectable()
export class MessageReceiptRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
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
}
